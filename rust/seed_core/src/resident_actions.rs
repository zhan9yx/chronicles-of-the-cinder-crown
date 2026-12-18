//! Resident interaction preparation and commit pipeline supporting all 5 core verbs
//! (`talk`, `trade`, `recruit`, `fight`, `leave`) with strict quote-vs-accept split,
//! lease/range/faction/visibility enforcement, and requester-only private receipts
//! (Blueprint §3.4 305A).

use crate::resident_authority::{
    ActiveQuote, AuthorityError, PrivateReceipt, ResidentAuthority, ResidentLifecycle,
};
use crate::resident_protocol::{
    AuthenticatedPeer, ResidentIntent, ResidentPosition, sha256_hex,
};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// Default maximum Euclidean interaction range in meters.
pub const DEFAULT_INTERACT_RANGE_M: f64 = 6.0;
/// Default trade quote lifetime in simulation ticks.
pub const DEFAULT_QUOTE_TTL_TICKS: u64 = 30;

/// Read-only interaction context passed to [`prepare_interaction`].
#[derive(Debug, Clone)]
pub struct InteractionView<'a> {
    pub authority: &'a ResidentAuthority,
    pub peer: AuthenticatedPeer,
    pub claimed_actor_id: String,
    pub actor_faction: String,
    pub actor_position: ResidentPosition,
    pub actor_balance_cp: u64,
    pub actor_inventory: BTreeMap<String, u64>,
    pub now_tick: u64,
    pub line_of_sight_clear: bool,
    pub max_range_m: f64,
    pub quote_ttl_ticks: u64,
}

impl<'a> InteractionView<'a> {
    /// Builds a standard interaction view with default range and quote TTL.
    pub fn new(
        authority: &'a ResidentAuthority,
        peer: AuthenticatedPeer,
        actor_faction: impl Into<String>,
        actor_position: ResidentPosition,
        actor_balance_cp: u64,
        now_tick: u64,
    ) -> Self {
        let claimed_actor_id = peer.actor_id.clone();
        Self {
            authority,
            peer,
            claimed_actor_id,
            actor_faction: actor_faction.into(),
            actor_position,
            actor_balance_cp,
            actor_inventory: BTreeMap::new(),
            now_tick,
            line_of_sight_clear: true,
            max_range_m: DEFAULT_INTERACT_RANGE_M,
            quote_ttl_ticks: DEFAULT_QUOTE_TTL_TICKS,
        }
    }
}

/// Time-bounded trade quote produced by a `QuoteRequest` without mutating world state.
pub type InteractionQuote = ActiveQuote;

/// Result of [`prepare_interaction`] — purely descriptive, zero world mutation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub enum InteractionOutcome {
    TalkReady {
        npc_id: String,
        option_id: Option<String>,
        recipient_peer_id: String,
    },
    QuoteIssued {
        quote: InteractionQuote,
        recipient_peer_id: String,
    },
    TradeAcceptReady {
        quote: InteractionQuote,
        balance_delta_cp: i64,
        recipient_peer_id: String,
    },
    RecruitReady {
        npc_id: String,
        actor_id: String,
        recipient_peer_id: String,
    },
    FightReady {
        npc_id: String,
        actor_id: String,
        recipient_peer_id: String,
    },
    LeaveReady {
        npc_id: String,
        actor_id: String,
        recipient_peer_id: String,
    },
}

/// Errors returned by [`prepare_interaction`] and [`commit_interaction`].
#[derive(Debug, Clone, PartialEq, Eq, Error)]
pub enum ActionError {
    #[error("unauthenticated peer: {0}")]
    UnauthenticatedPeer(String),
    #[error("spoofed identity: authenticated '{authenticated}' != claimed '{claimed}'")]
    SpoofedIdentity {
        authenticated: String,
        claimed: String,
    },
    #[error("resident not found: {0}")]
    ResidentNotFound(String),
    #[error("resident '{npc_id}' is unavailable ({lifecycle:?})")]
    ResidentUnavailable {
        npc_id: String,
        lifecycle: ResidentLifecycle,
    },
    #[error("resident '{0}' is out of visibility / line of sight")]
    NotVisible(String),
    #[error("resident '{npc_id}' is out of interaction range")]
    OutOfRange { npc_id: String },
    #[error("stale revision for '{npc_id}': expected {expected}, current {current}")]
    StaleRevision {
        npc_id: String,
        expected: u64,
        current: u64,
    },
    #[error("lease held by another actor '{holder}' on '{npc_id}'")]
    LeaseConflict { npc_id: String, holder: String },
    #[error("resident '{npc_id}' is hostile to faction '{faction}'")]
    HostileFaction { npc_id: String, faction: String },
    #[error("unsupported verb: {0}")]
    UnsupportedVerb(String),
    #[error("missing trade field: {0}")]
    MissingTradeField(String),
    #[error("item '{item_id}' not traded by '{npc_id}'")]
    ItemNotTraded { npc_id: String, item_id: String },
    #[error("insufficient stock for '{item_id}': requested {requested}, available {available}")]
    InsufficientStock {
        item_id: String,
        requested: u64,
        available: u64,
    },
    #[error("insufficient funds: required {required_cp} cp, available {available_cp} cp")]
    InsufficientFunds { required_cp: u64, available_cp: u64 },
    #[error("quote not found: {0}")]
    QuoteNotFound(String),
    #[error("quote '{quote_id}' belongs to another requester")]
    QuoteOwnerMismatch { quote_id: String },
    #[error("quote '{quote_id}' targets '{expected_npc}', not '{actual_npc}'")]
    QuoteTargetMismatch {
        quote_id: String,
        expected_npc: String,
        actual_npc: String,
    },
    #[error("quote '{quote_id}' expired at tick {expires_at_tick} (now_tick {now_tick})")]
    QuoteExpired {
        quote_id: String,
        expires_at_tick: u64,
        now_tick: u64,
    },
    #[error("resident inventory changed since quote '{quote_id}' (expected rev {expected_rev}, current {current_rev})")]
    StateChangedSinceQuote {
        quote_id: String,
        expected_rev: u64,
        current_rev: u64,
    },
    #[error("resident '{npc_id}' is already recruited by '{owner_actor_id}'")]
    AlreadyRecruited {
        npc_id: String,
        owner_actor_id: String,
    },
    #[error("resident '{0}' refuses recruitment")]
    NotWillingToRecruit(String),
    #[error("resident '{npc_id}' is not recruited by '{actor_id}'")]
    NotRecruitedByActor { npc_id: String, actor_id: String },
    #[error("authority error: {0}")]
    Authority(#[from] AuthorityError),
}

impl ActionError {
    /// Returns a stable canonical rejection reason code.
    pub fn reason(&self) -> &'static str {
        match self {
            Self::UnauthenticatedPeer(_) => "unauthenticated_peer",
            Self::SpoofedIdentity { .. } => "spoofed_identity",
            Self::ResidentNotFound(_) => "resident_not_found",
            Self::ResidentUnavailable { .. } => "resident_unavailable",
            Self::NotVisible(_) => "not_visible",
            Self::OutOfRange { .. } => "out_of_range",
            Self::StaleRevision { .. } => "stale_revision",
            Self::LeaseConflict { .. } => "lease_conflict",
            Self::HostileFaction { .. } => "hostile_faction",
            Self::UnsupportedVerb(_) => "unsupported_verb",
            Self::MissingTradeField(_) => "missing_trade_field",
            Self::ItemNotTraded { .. } => "item_not_traded",
            Self::InsufficientStock { .. } => "insufficient_stock",
            Self::InsufficientFunds { .. } => "insufficient_funds",
            Self::QuoteNotFound(_) => "quote_not_found",
            Self::QuoteOwnerMismatch { .. } => "quote_owner_mismatch",
            Self::QuoteTargetMismatch { .. } => "quote_target_mismatch",
            Self::QuoteExpired { .. } => "quote_expired",
            Self::StateChangedSinceQuote { .. } => "state_changed_since_quote",
            Self::AlreadyRecruited { .. } => "already_recruited",
            Self::NotWillingToRecruit(_) => "not_willing_to_recruit",
            Self::NotRecruitedByActor { .. } => "not_recruited_by_actor",
            Self::Authority(_) => "authority_error",
        }
    }
}

/// Pure, read-only preparation of a resident interaction across all 5 core verbs
/// (`talk`, `trade`, `recruit`, `fight`, `leave`). Never mutates world or authority state.
pub fn prepare_interaction(
    view: &InteractionView<'_>,
    intent: &ResidentIntent,
) -> Result<InteractionOutcome, ActionError> {
    if !view.peer.authenticated || view.peer.peer_id.is_empty() || view.peer.actor_id.is_empty() {
        return Err(ActionError::UnauthenticatedPeer(view.peer.peer_id.clone()));
    }
    if view.claimed_actor_id != view.peer.actor_id {
        return Err(ActionError::SpoofedIdentity {
            authenticated: view.peer.actor_id.clone(),
            claimed: view.claimed_actor_id.clone(),
        });
    }

    let resident = view
        .authority
        .resident(&intent.npc_id)
        .ok_or_else(|| ActionError::ResidentNotFound(intent.npc_id.clone()))?;

    if resident.lifecycle.is_unavailable() {
        return Err(ActionError::ResidentUnavailable {
            npc_id: resident.npc_id.clone(),
            lifecycle: resident.lifecycle,
        });
    }

    // Check revision continuity.
    if intent.expected_revision != resident.revision {
        return Err(ActionError::StaleRevision {
            npc_id: resident.npc_id.clone(),
            expected: intent.expected_revision,
            current: resident.revision,
        });
    }

    // Check active lease ownership if another actor holds the resident's lease.
    if let Some(holder) = &resident.lease_holder {
        if holder != &view.peer.actor_id {
            return Err(ActionError::LeaseConflict {
                npc_id: resident.npc_id.clone(),
                holder: holder.clone(),
            });
        }
    }

    // `leave` applies to an owned companion even if momentarily out of LOS; all other verbs require LOS + range.
    if intent.verb != "leave" {
        if !view.line_of_sight_clear {
            return Err(ActionError::NotVisible(resident.npc_id.clone()));
        }
        let dist = distance_3d(view.actor_position, resident.position);
        if !dist.is_finite() || dist > view.max_range_m {
            return Err(ActionError::OutOfRange {
                npc_id: resident.npc_id.clone(),
            });
        }
    }

    let is_hostile = resident.hostile_to_factions.contains(&view.actor_faction);

    match intent.verb.as_str() {
        "talk" => {
            if is_hostile {
                return Err(ActionError::HostileFaction {
                    npc_id: resident.npc_id.clone(),
                    faction: view.actor_faction.clone(),
                });
            }
            Ok(InteractionOutcome::TalkReady {
                npc_id: resident.npc_id.clone(),
                option_id: intent.option_id.clone(),
                recipient_peer_id: view.peer.peer_id.clone(),
            })
        }
        "trade" => {
            if is_hostile {
                return Err(ActionError::HostileFaction {
                    npc_id: resident.npc_id.clone(),
                    faction: view.actor_faction.clone(),
                });
            }
            let action = intent
                .action
                .as_deref()
                .ok_or_else(|| ActionError::MissingTradeField("action".to_string()))?;
            match action {
                "quote" => prepare_trade_quote(view, intent, resident),
                "accept" => prepare_trade_accept(view, intent, resident),
                other => Err(ActionError::MissingTradeField(other.to_string())),
            }
        }
        "recruit" => {
            if is_hostile {
                return Err(ActionError::HostileFaction {
                    npc_id: resident.npc_id.clone(),
                    faction: view.actor_faction.clone(),
                });
            }
            if let Some(owner) = view.authority.owner_of(&resident.npc_id) {
                if owner != view.peer.actor_id {
                    return Err(ActionError::AlreadyRecruited {
                        npc_id: resident.npc_id.clone(),
                        owner_actor_id: owner.to_string(),
                    });
                }
            }
            if !resident.willing_to_recruit {
                return Err(ActionError::NotWillingToRecruit(resident.npc_id.clone()));
            }
            Ok(InteractionOutcome::RecruitReady {
                npc_id: resident.npc_id.clone(),
                actor_id: view.peer.actor_id.clone(),
                recipient_peer_id: view.peer.peer_id.clone(),
            })
        }
        "fight" => Ok(InteractionOutcome::FightReady {
            npc_id: resident.npc_id.clone(),
            actor_id: view.peer.actor_id.clone(),
            recipient_peer_id: view.peer.peer_id.clone(),
        }),
        "leave" => {
            let Some(owner) = view.authority.owner_of(&resident.npc_id) else {
                return Err(ActionError::NotRecruitedByActor {
                    npc_id: resident.npc_id.clone(),
                    actor_id: view.peer.actor_id.clone(),
                });
            };
            if owner != view.peer.actor_id {
                return Err(ActionError::NotRecruitedByActor {
                    npc_id: resident.npc_id.clone(),
                    actor_id: view.peer.actor_id.clone(),
                });
            }
            Ok(InteractionOutcome::LeaveReady {
                npc_id: resident.npc_id.clone(),
                actor_id: view.peer.actor_id.clone(),
                recipient_peer_id: view.peer.peer_id.clone(),
            })
        }
        other => Err(ActionError::UnsupportedVerb(other.to_string())),
    }
}

/// Validates and commits a prepared interaction against [`ResidentAuthority`],
/// enforcing the strict quote-vs-accept split and emitting a [`PrivateReceipt`]
/// strictly to the requester's peer mailbox.
#[allow(clippy::too_many_arguments)]
pub fn commit_interaction(
    authority: &mut ResidentAuthority,
    peer: &AuthenticatedPeer,
    claimed_actor_id: &str,
    actor_faction: &str,
    actor_position: ResidentPosition,
    actor_balance_cp: &mut u64,
    actor_inventory: &mut BTreeMap<String, u64>,
    now_tick: u64,
    line_of_sight_clear: bool,
    intent: &ResidentIntent,
) -> Result<(InteractionOutcome, PrivateReceipt), ActionError> {
    let outcome = {
        let view = InteractionView {
            authority: &*authority,
            peer: peer.clone(),
            claimed_actor_id: claimed_actor_id.to_string(),
            actor_faction: actor_faction.to_string(),
            actor_position,
            actor_balance_cp: *actor_balance_cp,
            actor_inventory: actor_inventory.clone(),
            now_tick,
            line_of_sight_clear,
            max_range_m: DEFAULT_INTERACT_RANGE_M,
            quote_ttl_ticks: DEFAULT_QUOTE_TTL_TICKS,
        };
        prepare_interaction(&view, intent)?
    };

    match &outcome {
        InteractionOutcome::TalkReady { npc_id, .. } => {
            authority.heartbeat(peer.actor_id.clone(), now_tick);
            let receipt = authority.emit_private_receipt(
                peer.peer_id.clone(),
                peer.actor_id.clone(),
                npc_id.clone(),
                "talk",
                now_tick,
                true,
                "ok",
                None,
                0,
            );
            Ok((outcome, receipt))
        }
        InteractionOutcome::QuoteIssued { quote, .. } => {
            // Strict quote-vs-accept split: register quote ONLY, zero inventory/balance/lifecycle mutation.
            authority.heartbeat(peer.actor_id.clone(), now_tick);
            authority.register_quote(quote.clone());
            let receipt = authority.emit_private_receipt(
                peer.peer_id.clone(),
                peer.actor_id.clone(),
                quote.npc_id.clone(),
                "trade_quote",
                now_tick,
                true,
                "quote_issued",
                Some(quote.quote_id.clone()),
                0,
            );
            Ok((outcome, receipt))
        }
        InteractionOutcome::TradeAcceptReady {
            quote,
            balance_delta_cp,
            ..
        } => {
            authority.heartbeat(peer.actor_id.clone(), now_tick);
            let _ = authority.take_quote(&quote.quote_id);

            if quote.side == "buy" {
                *actor_balance_cp = actor_balance_cp.saturating_sub(quote.total_price_cp);
                let actor_entry = actor_inventory.entry(quote.item_id.clone()).or_insert(0);
                *actor_entry = actor_entry.saturating_add(quote.quantity);

                if let Some(res) = authority.resident_mut(&quote.npc_id) {
                    if let Some(stock) = res.inventory.get_mut(&quote.item_id) {
                        *stock = stock.saturating_sub(quote.quantity);
                    }
                    res.inventory_revision = res.inventory_revision.saturating_add(1);
                    res.revision = res.revision.saturating_add(1);
                }
            } else {
                *actor_balance_cp = actor_balance_cp.saturating_add(quote.total_price_cp);
                if let Some(qty) = actor_inventory.get_mut(&quote.item_id) {
                    *qty = qty.saturating_sub(quote.quantity);
                    if *qty == 0 {
                        actor_inventory.remove(&quote.item_id);
                    }
                }
                if let Some(res) = authority.resident_mut(&quote.npc_id) {
                    let entry = res.inventory.entry(quote.item_id.clone()).or_insert(0);
                    *entry = entry.saturating_add(quote.quantity);
                    res.inventory_revision = res.inventory_revision.saturating_add(1);
                    res.revision = res.revision.saturating_add(1);
                }
            }

            let receipt = authority.emit_private_receipt(
                peer.peer_id.clone(),
                peer.actor_id.clone(),
                quote.npc_id.clone(),
                "trade_accept",
                now_tick,
                true,
                "trade_settled",
                Some(quote.quote_id.clone()),
                *balance_delta_cp,
            );
            Ok((outcome, receipt))
        }
        InteractionOutcome::RecruitReady {
            npc_id, actor_id, ..
        } => {
            authority.recruit(actor_id, npc_id, now_tick)?;
            let receipt = authority.emit_private_receipt(
                peer.peer_id.clone(),
                peer.actor_id.clone(),
                npc_id.clone(),
                "recruit",
                now_tick,
                true,
                "recruited",
                None,
                0,
            );
            Ok((outcome, receipt))
        }
        InteractionOutcome::FightReady { npc_id, .. } => {
            authority.heartbeat(peer.actor_id.clone(), now_tick);
            if let Some(res) = authority.resident_mut(npc_id) {
                res.hostile_to_factions.insert(actor_faction.to_string());
                res.revision = res.revision.saturating_add(1);
            }
            let receipt = authority.emit_private_receipt(
                peer.peer_id.clone(),
                peer.actor_id.clone(),
                npc_id.clone(),
                "fight",
                now_tick,
                true,
                "combat_engaged",
                None,
                0,
            );
            Ok((outcome, receipt))
        }
        InteractionOutcome::LeaveReady {
            npc_id, actor_id, ..
        } => {
            authority.release_recruited(actor_id, npc_id)?;
            let receipt = authority.emit_private_receipt(
                peer.peer_id.clone(),
                peer.actor_id.clone(),
                npc_id.clone(),
                "leave",
                now_tick,
                true,
                "released",
                None,
                0,
            );
            Ok((outcome, receipt))
        }
    }
}

fn prepare_trade_quote(
    view: &InteractionView<'_>,
    intent: &ResidentIntent,
    resident: &crate::resident_authority::ResidentRecord,
) -> Result<InteractionOutcome, ActionError> {
    let item_id = intent
        .item_id
        .as_deref()
        .ok_or_else(|| ActionError::MissingTradeField("itemId".to_string()))?;
    let side = intent
        .side
        .as_deref()
        .ok_or_else(|| ActionError::MissingTradeField("side".to_string()))?;
    let quantity = intent
        .quantity
        .ok_or_else(|| ActionError::MissingTradeField("quantity".to_string()))?;

    let unit_price_cp = *resident
        .prices_cp
        .get(item_id)
        .ok_or_else(|| ActionError::ItemNotTraded {
            npc_id: resident.npc_id.clone(),
            item_id: item_id.to_string(),
        })?;

    if side == "buy" {
        let available = resident.inventory.get(item_id).copied().unwrap_or(0);
        if available < quantity {
            return Err(ActionError::InsufficientStock {
                item_id: item_id.to_string(),
                requested: quantity,
                available,
            });
        }
    } else if side == "sell" {
        let owned = view.actor_inventory.get(item_id).copied().unwrap_or(0);
        if owned < quantity {
            return Err(ActionError::InsufficientStock {
                item_id: item_id.to_string(),
                requested: quantity,
                available: owned,
            });
        }
    } else {
        return Err(ActionError::MissingTradeField("side".to_string()));
    }

    let total_price_cp = unit_price_cp.saturating_mul(quantity);
    let ttl = view.quote_ttl_ticks.max(1);
    let expires_at_tick = view.now_tick.saturating_add(ttl);
    let quote_seed = format!(
        "quote:{}:{}:{}:{}:{}:{}:{}:{}",
        view.peer.peer_id,
        view.peer.actor_id,
        resident.npc_id,
        item_id,
        side,
        quantity,
        resident.inventory_revision,
        view.now_tick
    );
    let quote_hash = sha256_hex(quote_seed.as_bytes());
    let short_hex: String = quote_hash.chars().take(16).collect();
    let quote_id = format!("q_{short_hex}");

    let quote = InteractionQuote {
        quote_id,
        requester_peer_id: view.peer.peer_id.clone(),
        requester_actor_id: view.peer.actor_id.clone(),
        npc_id: resident.npc_id.clone(),
        item_id: item_id.to_string(),
        side: side.to_string(),
        quantity,
        unit_price_cp,
        total_price_cp,
        stock_revision: resident.inventory_revision,
        issued_at_tick: view.now_tick,
        expires_at_tick,
    };

    Ok(InteractionOutcome::QuoteIssued {
        quote,
        recipient_peer_id: view.peer.peer_id.clone(),
    })
}

fn prepare_trade_accept(
    view: &InteractionView<'_>,
    intent: &ResidentIntent,
    resident: &crate::resident_authority::ResidentRecord,
) -> Result<InteractionOutcome, ActionError> {
    let quote_id = intent
        .quote_id
        .as_deref()
        .ok_or_else(|| ActionError::MissingTradeField("quoteId".to_string()))?;

    let quote = view
        .authority
        .get_quote(quote_id)
        .ok_or_else(|| ActionError::QuoteNotFound(quote_id.to_string()))?;

    if quote.requester_peer_id != view.peer.peer_id
        || quote.requester_actor_id != view.peer.actor_id
    {
        return Err(ActionError::QuoteOwnerMismatch {
            quote_id: quote.quote_id.clone(),
        });
    }
    if quote.npc_id != resident.npc_id {
        return Err(ActionError::QuoteTargetMismatch {
            quote_id: quote.quote_id.clone(),
            expected_npc: quote.npc_id.clone(),
            actual_npc: resident.npc_id.clone(),
        });
    }
    if quote.is_expired(view.now_tick) {
        return Err(ActionError::QuoteExpired {
            quote_id: quote.quote_id.clone(),
            expires_at_tick: quote.expires_at_tick,
            now_tick: view.now_tick,
        });
    }
    if resident.inventory_revision != quote.stock_revision {
        return Err(ActionError::StateChangedSinceQuote {
            quote_id: quote.quote_id.clone(),
            expected_rev: quote.stock_revision,
            current_rev: resident.inventory_revision,
        });
    }

    let balance_delta_cp = if quote.side == "buy" {
        let available = resident.inventory.get(&quote.item_id).copied().unwrap_or(0);
        if available < quote.quantity {
            return Err(ActionError::InsufficientStock {
                item_id: quote.item_id.clone(),
                requested: quote.quantity,
                available,
            });
        }
        if view.actor_balance_cp < quote.total_price_cp {
            return Err(ActionError::InsufficientFunds {
                required_cp: quote.total_price_cp,
                available_cp: view.actor_balance_cp,
            });
        }
        -(quote.total_price_cp as i64)
    } else {
        let owned = view
            .actor_inventory
            .get(&quote.item_id)
            .copied()
            .unwrap_or(0);
        if owned < quote.quantity {
            return Err(ActionError::InsufficientStock {
                item_id: quote.item_id.clone(),
                requested: quote.quantity,
                available: owned,
            });
        }
        quote.total_price_cp as i64
    };

    Ok(InteractionOutcome::TradeAcceptReady {
        quote: quote.clone(),
        balance_delta_cp,
        recipient_peer_id: view.peer.peer_id.clone(),
    })
}

fn distance_3d(a: ResidentPosition, b: ResidentPosition) -> f64 {
    let dx = a.x - b.x;
    let dy = a.y - b.y;
    let dz = a.z - b.z;
    (dx * dx + dy * dy + dz * dz).sqrt()
}
