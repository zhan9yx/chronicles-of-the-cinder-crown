//! Atomic interaction ports, portable item instances, host state, and
//! deterministic tick-based port leases for `seed_core`.

use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use thiserror::Error;

/// All 20 canonical atomic interaction port kinds from `AtomicSpec.js`, plus
/// an extensible `Custom` variant for mod or future domain ports.
#[derive(Debug, Clone, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum AtomicPortKind {
    Display,
    Surface,
    Cargo,
    Storage,
    Input,
    Output,
    Fuel,
    Seat,
    Rest,
    Station,
    Counter,
    Text,
    Light,
    Control,
    Door,
    Water,
    Resource,
    Passenger,
    Helm,
    Clue,
    Custom(String),
}

impl AtomicPortKind {
    /// Returns the 20 standard built-in port kinds in canonical order.
    pub fn standard_kinds() -> [AtomicPortKind; 20] {
        [
            Self::Display,
            Self::Surface,
            Self::Cargo,
            Self::Storage,
            Self::Input,
            Self::Output,
            Self::Fuel,
            Self::Seat,
            Self::Rest,
            Self::Station,
            Self::Counter,
            Self::Text,
            Self::Light,
            Self::Control,
            Self::Door,
            Self::Water,
            Self::Resource,
            Self::Passenger,
            Self::Helm,
            Self::Clue,
        ]
    }

    /// Canonical lowercase identifier matching `AtomicSpec.js`.
    pub fn as_str(&self) -> &str {
        match self {
            Self::Display => "display",
            Self::Surface => "surface",
            Self::Cargo => "cargo",
            Self::Storage => "storage",
            Self::Input => "input",
            Self::Output => "output",
            Self::Fuel => "fuel",
            Self::Seat => "seat",
            Self::Rest => "rest",
            Self::Station => "station",
            Self::Counter => "counter",
            Self::Text => "text",
            Self::Light => "light",
            Self::Control => "control",
            Self::Door => "door",
            Self::Water => "water",
            Self::Resource => "resource",
            Self::Passenger => "passenger",
            Self::Helm => "helm",
            Self::Clue => "clue",
            Self::Custom(name) => name.as_str(),
        }
    }

    /// Parses a port kind string into a built-in variant or `Custom`.
    pub fn from_kind_str(kind: &str) -> Self {
        match kind {
            "display" => Self::Display,
            "surface" => Self::Surface,
            "cargo" => Self::Cargo,
            "storage" => Self::Storage,
            "input" => Self::Input,
            "output" => Self::Output,
            "fuel" => Self::Fuel,
            "seat" => Self::Seat,
            "rest" => Self::Rest,
            "station" => Self::Station,
            "counter" => Self::Counter,
            "text" => Self::Text,
            "light" => Self::Light,
            "control" => Self::Control,
            "door" => Self::Door,
            "water" => Self::Water,
            "resource" => Self::Resource,
            "passenger" => Self::Passenger,
            "helm" => Self::Helm,
            "clue" => Self::Clue,
            other => Self::Custom(other.to_string()),
        }
    }

    /// Visible mount ports (`display`, `surface`, `cargo`).
    pub fn is_visible(&self) -> bool {
        matches!(self, Self::Display | Self::Surface | Self::Cargo)
    }

    /// Stock/inventory ports (`storage`, `input`, `output`, `fuel`).
    pub fn is_stock(&self) -> bool {
        matches!(self, Self::Storage | Self::Input | Self::Output | Self::Fuel)
    }

    /// Returns true if items can be placed into or taken from this port kind.
    pub fn supports_items(&self) -> bool {
        self.is_visible() || self.is_stock()
    }

    /// Returns true if this port is a `seat` or `rest` actor anchor.
    pub fn is_seat_or_rest_anchor(&self) -> bool {
        matches!(self, Self::Seat | Self::Rest)
    }

    /// Returns true if this port accepts placing or depositing items.
    /// Matches `AtomicSpec.js` `portVerbs` containing `"place"` or `"deposit"`.
    pub fn accepts_item_placement(&self) -> bool {
        matches!(
            self,
            Self::Display
                | Self::Surface
                | Self::Cargo
                | Self::Storage
                | Self::Input
                | Self::Fuel
        )
    }

    /// Returns true if item placement is forbidden on this port kind.
    /// Explicitly marks `seat` and `rest` anchors (and all non-placement ports) as `true`.
    pub fn forbids_item_placement(&self) -> bool {
        self.is_seat_or_rest_anchor() || !self.accepts_item_placement()
    }

    /// Returns true if items can be harvested, taken, or withdrawn from this port kind.
    /// Matches `AtomicSpec.js` `portVerbs` containing `"take"`, `"withdraw"`, or `"gather"`.
    pub fn supports_harvest(&self) -> bool {
        matches!(
            self,
            Self::Display
                | Self::Surface
                | Self::Cargo
                | Self::Storage
                | Self::Input
                | Self::Output
                | Self::Fuel
                | Self::Resource
        )
    }

    /// Canonical interaction verbs per port kind, matching `AtomicSpec.js` `portVerbs`.
    pub fn canonical_verbs(&self) -> &'static [&'static str] {
        match self {
            Self::Display => &["place", "take"],
            Self::Surface => &["place", "take"],
            Self::Cargo => &["place", "take"],
            Self::Storage => &["open", "close", "deposit", "withdraw"],
            Self::Input => &["deposit", "withdraw"],
            Self::Output => &["withdraw"],
            Self::Fuel => &["deposit", "withdraw"],
            Self::Seat => &["sit", "leave"],
            Self::Rest => &["rest", "leave"],
            Self::Station => &["begin", "craft", "leave"],
            Self::Counter => &["trade", "leave"],
            Self::Text => &["read"],
            Self::Light => &["light", "extinguish"],
            Self::Control => &["activate", "reset"],
            Self::Door => &["open", "close"],
            Self::Water => &["draw", "fill"],
            Self::Resource => &["gather"],
            Self::Passenger => &["board", "leave"],
            Self::Helm => &["pilot", "leave"],
            Self::Clue => &["inspect"],
            Self::Custom(_) => &[],
        }
    }

    /// Returns true if `verb` is one of the canonical verbs for this port kind.
    pub fn supports_verb(&self, verb: &str) -> bool {
        self.canonical_verbs().contains(&verb)
    }

    /// Returns the canonical 20-class `(kind_str, verbs)` table matching `AtomicSpec.js`.
    pub fn standard_port_verb_table() -> [(&'static str, &'static [&'static str]); 20] {
        [
            ("display", &["place", "take"]),
            ("surface", &["place", "take"]),
            ("cargo", &["place", "take"]),
            ("storage", &["open", "close", "deposit", "withdraw"]),
            ("input", &["deposit", "withdraw"]),
            ("output", &["withdraw"]),
            ("fuel", &["deposit", "withdraw"]),
            ("seat", &["sit", "leave"]),
            ("rest", &["rest", "leave"]),
            ("station", &["begin", "craft", "leave"]),
            ("counter", &["trade", "leave"]),
            ("text", &["read"]),
            ("light", &["light", "extinguish"]),
            ("control", &["activate", "reset"]),
            ("door", &["open", "close"]),
            ("water", &["draw", "fill"]),
            ("resource", &["gather"]),
            ("passenger", &["board", "leave"]),
            ("helm", &["pilot", "leave"]),
            ("clue", &["inspect"]),
        ]
    }
}

/// Errors produced by atomic world registration, interaction, and lease operations.
#[derive(Debug, Clone, PartialEq, Error)]
pub enum AtomicError {
    #[error("invalid identifier: {0}")]
    InvalidId(String),
    #[error("host '{0}' is already registered")]
    DuplicateHost(String),
    #[error("item '{0}' is already registered")]
    DuplicateItem(String),
    #[error("host '{0}' not found")]
    HostNotFound(String),
    #[error("port '{port_id}' not found on host '{host_id}'")]
    PortNotFound { host_id: String, port_id: String },
    #[error("item '{0}' not found")]
    ItemNotFound(String),
    #[error("item '{item_id}' is already placed at '{host_id}:{port_id}'")]
    ItemAlreadyPlaced {
        item_id: String,
        host_id: String,
        port_id: String,
    },
    #[error("item '{item_id}' is not present in port '{host_id}:{port_id}'")]
    ItemNotInPort {
        item_id: String,
        host_id: String,
        port_id: String,
    },
    #[error("port '{host_id}:{port_id}' with kind '{kind:?}' does not support this operation")]
    UnsupportedPortKind {
        host_id: String,
        port_id: String,
        kind: AtomicPortKind,
    },
    #[error("host '{host_id}' lacks required capability '{capability}'")]
    HostMissingCapability {
        host_id: String,
        capability: &'static str,
    },
    #[error("item '{item_id}' tags are not accepted by port '{host_id}:{port_id}'")]
    TagMismatch {
        item_id: String,
        host_id: String,
        port_id: String,
    },
    #[error("port '{host_id}:{port_id}' reached capacity limit of {capacity_slots} slots")]
    PortCapacityExceeded {
        host_id: String,
        port_id: String,
        capacity_slots: usize,
    },
    #[error(
        "port '{host_id}:{port_id}' weight limit exceeded ({current_kg} + {added_kg} > {max_kg} kg)"
    )]
    WeightLimitExceeded {
        host_id: String,
        port_id: String,
        current_kg: f32,
        added_kg: f32,
        max_kg: f32,
    },
    #[error("invalid numeric value: {0}")]
    InvalidValue(String),
    #[error("host '{host_id}' has insufficient fuel to ignite")]
    InsufficientFuel { host_id: String },
    #[error("lease ttl_ticks must be greater than zero")]
    InvalidLeaseTtl,
    #[error("port '{host_id}:{port_id}' is currently leased by '{current_holder}'")]
    LeaseConflict {
        host_id: String,
        port_id: String,
        current_holder: String,
    },
    #[error("lease {0} not found")]
    LeaseNotFound(u64),
    #[error("lease {lease_id} is held by '{expected}', not '{actual}'")]
    LeaseHolderMismatch {
        lease_id: u64,
        expected: String,
        actual: String,
    },
    #[error("lease {lease_id} expired at tick {expires_tick} (now {now_tick})")]
    LeaseExpired {
        lease_id: u64,
        expires_tick: u64,
        now_tick: u64,
    },
}

/// A portable item instance tracked by `AtomicWorld`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct ItemInstance {
    pub item_id: String,
    pub template_id: String,
    pub weight_kg: f32,
    pub durability01: f32,
    pub max_durability: f32,
    pub tags: Vec<String>,
    pub status_ids: Vec<String>,
}

impl ItemInstance {
    /// Creates a new item instance with full durability (`1.0`).
    pub fn new(
        item_id: impl Into<String>,
        template_id: impl Into<String>,
        weight_kg: f32,
        max_durability: f32,
        tags: Vec<String>,
    ) -> Self {
        Self {
            item_id: item_id.into(),
            template_id: template_id.into(),
            weight_kg,
            durability01: 1.0,
            max_durability,
            tags,
            status_ids: Vec::new(),
        }
    }

    /// Returns true if the item carries the given tag.
    pub fn has_tag(&self, tag: &str) -> bool {
        self.tags.iter().any(|t| t == tag)
    }
}

/// An interaction port attached to an `AtomicHost`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct AtomicPort {
    pub port_id: String,
    pub kind: AtomicPortKind,
    pub capacity_slots: usize,
    pub max_weight_kg: Option<f32>,
    pub accepted_tags: Vec<String>,
    pub item_ids: Vec<String>,
    pub domain: Option<String>,
}

impl AtomicPort {
    /// Creates a port with default single-slot capacity and unrestricted tags.
    pub fn new(port_id: impl Into<String>, kind: AtomicPortKind) -> Self {
        Self {
            port_id: port_id.into(),
            kind,
            capacity_slots: 1,
            max_weight_kg: None,
            accepted_tags: Vec::new(),
            item_ids: Vec::new(),
            domain: None,
        }
    }

    /// Configures maximum item slot count for this port.
    pub fn with_capacity_slots(mut self, capacity_slots: usize) -> Self {
        self.capacity_slots = capacity_slots;
        self
    }

    /// Configures maximum total item weight in kilograms for this port.
    pub fn with_max_weight_kg(mut self, max_weight_kg: f32) -> Self {
        self.max_weight_kg = Some(max_weight_kg);
        self
    }

    /// Restricts accepted item tags for placement/deposit operations.
    pub fn with_accepted_tags(mut self, accepted_tags: Vec<String>) -> Self {
        self.accepted_tags = accepted_tags;
        self
    }

    /// Sets an optional crafting/interaction domain (e.g. for `Station` ports).
    pub fn with_domain(mut self, domain: impl Into<String>) -> Self {
        self.domain = Some(domain.into());
        self
    }
}

/// An interactive world object hosting one or more `AtomicPort` entries.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct AtomicHost {
    pub host_id: String,
    pub ports: BTreeMap<String, AtomicPort>,
    pub open_state01: f32,
    pub lit: bool,
    pub fuel_units: f32,
}

impl AtomicHost {
    /// Creates a new closed, unlit host with zero fuel and no ports.
    pub fn new(host_id: impl Into<String>) -> Self {
        Self {
            host_id: host_id.into(),
            ports: BTreeMap::new(),
            open_state01: 0.0,
            lit: false,
            fuel_units: 0.0,
        }
    }

    /// Inserts or replaces a port on this host.
    pub fn add_port(&mut self, port: AtomicPort) {
        self.ports.insert(port.port_id.clone(), port);
    }

    /// Looks up an immutable reference to a port by ID.
    pub fn get_port(&self, port_id: &str) -> Option<&AtomicPort> {
        self.ports.get(port_id)
    }

    /// Looks up a mutable reference to a port by ID.
    pub fn get_port_mut(&mut self, port_id: &str) -> Option<&mut AtomicPort> {
        self.ports.get_mut(port_id)
    }

    /// Returns true if any port on this host matches `kind`.
    pub fn has_port_kind(&self, kind: &AtomicPortKind) -> bool {
        self.ports.values().any(|p| &p.kind == kind)
    }
}

/// Exclusive time-bounded lease granting one holder access to a host port.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PortLease {
    pub lease_id: u64,
    pub host_id: String,
    pub port_id: String,
    pub holder_id: String,
    pub expires_tick: u64,
}

/// Deterministic table managing exclusive port leases without wall-clock time.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PortLeaseTable {
    next_lease_id: u64,
    leases: BTreeMap<(String, String), PortLease>,
}

impl Default for PortLeaseTable {
    fn default() -> Self {
        Self::new()
    }
}

impl PortLeaseTable {
    /// Creates an empty lease table with `lease_id` starting at 1.
    pub fn new() -> Self {
        Self {
            next_lease_id: 1,
            leases: BTreeMap::new(),
        }
    }

    /// Acquires an exclusive lease on `(host_id, port_id)` for `holder_id`.
    /// Rejects with `AtomicError::LeaseConflict` if another holder holds an
    /// active lease at `now_tick`. If the same holder already holds an active
    /// lease, extends its expiry and returns the updated lease.
    pub fn acquire(
        &mut self,
        host_id: impl Into<String>,
        port_id: impl Into<String>,
        holder_id: impl Into<String>,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<PortLease, AtomicError> {
        let host_id = host_id.into();
        let port_id = port_id.into();
        let holder_id = holder_id.into();

        if host_id.trim().is_empty() || port_id.trim().is_empty() || holder_id.trim().is_empty() {
            return Err(AtomicError::InvalidId(
                "host_id, port_id, and holder_id must be non-empty".to_string(),
            ));
        }
        if ttl_ticks == 0 {
            return Err(AtomicError::InvalidLeaseTtl);
        }

        let key = (host_id.clone(), port_id.clone());
        let new_expiry = now_tick.saturating_add(ttl_ticks);

        if let Some(existing) = self.leases.get_mut(&key) {
            if existing.expires_tick > now_tick {
                if existing.holder_id == holder_id {
                    existing.expires_tick = new_expiry;
                    return Ok(existing.clone());
                }
                return Err(AtomicError::LeaseConflict {
                    host_id,
                    port_id,
                    current_holder: existing.holder_id.clone(),
                });
            }
        }

        let lease_id = self.next_lease_id;
        self.next_lease_id = self.next_lease_id.saturating_add(1);
        let lease = PortLease {
            lease_id,
            host_id,
            port_id,
            holder_id,
            expires_tick: new_expiry,
        };
        self.leases.insert(key, lease.clone());
        Ok(lease)
    }

    /// Renews an existing active lease owned by `holder_id`.
    pub fn renew(
        &mut self,
        lease_id: u64,
        holder_id: &str,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<PortLease, AtomicError> {
        if ttl_ticks == 0 {
            return Err(AtomicError::InvalidLeaseTtl);
        }
        let Some(lease) = self.leases.values_mut().find(|l| l.lease_id == lease_id) else {
            return Err(AtomicError::LeaseNotFound(lease_id));
        };
        if lease.holder_id != holder_id {
            return Err(AtomicError::LeaseHolderMismatch {
                lease_id,
                expected: lease.holder_id.clone(),
                actual: holder_id.to_string(),
            });
        }
        if lease.expires_tick <= now_tick {
            return Err(AtomicError::LeaseExpired {
                lease_id,
                expires_tick: lease.expires_tick,
                now_tick,
            });
        }
        lease.expires_tick = now_tick.saturating_add(ttl_ticks);
        Ok(lease.clone())
    }

    /// Releases a specific lease owned by `holder_id`.
    pub fn release(&mut self, lease_id: u64, holder_id: &str) -> Result<PortLease, AtomicError> {
        let found_key = self
            .leases
            .iter()
            .find(|(_, lease)| lease.lease_id == lease_id)
            .map(|(k, lease)| (k.clone(), lease.holder_id.clone()));

        let Some((key, expected_holder)) = found_key else {
            return Err(AtomicError::LeaseNotFound(lease_id));
        };
        if expected_holder != holder_id {
            return Err(AtomicError::LeaseHolderMismatch {
                lease_id,
                expected: expected_holder,
                actual: holder_id.to_string(),
            });
        }
        match self.leases.remove(&key) {
            Some(removed) => Ok(removed),
            None => Err(AtomicError::LeaseNotFound(lease_id)),
        }
    }

    /// Releases all leases held by `holder_id` (for disconnect cleanup).
    pub fn release_by_holder(&mut self, holder_id: &str) -> Vec<PortLease> {
        let keys: Vec<(String, String)> = self
            .leases
            .iter()
            .filter(|(_, lease)| lease.holder_id == holder_id)
            .map(|(k, _)| k.clone())
            .collect();
        let mut released = Vec::with_capacity(keys.len());
        for key in keys {
            if let Some(lease) = self.leases.remove(&key) {
                released.push(lease);
            }
        }
        released
    }

    /// Removes and returns all leases whose `expires_tick <= now_tick`.
    pub fn sweep_expired(&mut self, now_tick: u64) -> Vec<PortLease> {
        let keys: Vec<(String, String)> = self
            .leases
            .iter()
            .filter(|(_, lease)| lease.expires_tick <= now_tick)
            .map(|(k, _)| k.clone())
            .collect();
        let mut expired = Vec::with_capacity(keys.len());
        for key in keys {
            if let Some(lease) = self.leases.remove(&key) {
                expired.push(lease);
            }
        }
        expired
    }

    /// Returns the active lease for `(host_id, port_id)` at `now_tick`, if any.
    pub fn active_lease(&self, host_id: &str, port_id: &str, now_tick: u64) -> Option<&PortLease> {
        let key = (host_id.to_string(), port_id.to_string());
        self.leases.get(&key).filter(|l| l.expires_tick > now_tick)
    }

    /// Number of lease entries currently stored in the table.
    pub fn len(&self) -> usize {
        self.leases.len()
    }

    /// Returns true if the lease table has no entries.
    pub fn is_empty(&self) -> bool {
        self.leases.is_empty()
    }
}

/// Unified deterministic container for atomic hosts, portable items, and leases.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct AtomicWorld {
    hosts: BTreeMap<String, AtomicHost>,
    items: BTreeMap<String, ItemInstance>,
    item_locations: BTreeMap<String, (String, String)>,
    leases: PortLeaseTable,
}

impl AtomicWorld {
    /// Creates an empty `AtomicWorld`.
    pub fn new() -> Self {
        Self::default()
    }

    /// Registers an interactive host.
    pub fn register_host(&mut self, host: AtomicHost) -> Result<(), AtomicError> {
        if host.host_id.trim().is_empty() {
            return Err(AtomicError::InvalidId("host_id cannot be empty".to_string()));
        }
        if self.hosts.contains_key(&host.host_id) {
            return Err(AtomicError::DuplicateHost(host.host_id));
        }
        self.hosts.insert(host.host_id.clone(), host);
        Ok(())
    }

    /// Returns an immutable reference to a registered host.
    pub fn get_host(&self, host_id: &str) -> Option<&AtomicHost> {
        self.hosts.get(host_id)
    }

    /// Returns a mutable reference to a registered host.
    pub fn get_host_mut(&mut self, host_id: &str) -> Option<&mut AtomicHost> {
        self.hosts.get_mut(host_id)
    }

    /// Registers a portable item instance.
    pub fn register_item(&mut self, item: ItemInstance) -> Result<(), AtomicError> {
        if item.item_id.trim().is_empty() {
            return Err(AtomicError::InvalidId("item_id cannot be empty".to_string()));
        }
        if !item.weight_kg.is_finite() || item.weight_kg < 0.0 {
            return Err(AtomicError::InvalidValue(
                "weight_kg must be finite and non-negative".to_string(),
            ));
        }
        if !item.durability01.is_finite() || !item.max_durability.is_finite() {
            return Err(AtomicError::InvalidValue(
                "durability values must be finite".to_string(),
            ));
        }
        if self.items.contains_key(&item.item_id) {
            return Err(AtomicError::DuplicateItem(item.item_id));
        }
        self.items.insert(item.item_id.clone(), item);
        Ok(())
    }

    /// Returns an immutable reference to a registered item.
    pub fn get_item(&self, item_id: &str) -> Option<&ItemInstance> {
        self.items.get(item_id)
    }

    /// Returns the `(host_id, port_id)` where `item_id` is currently placed.
    pub fn item_location(&self, item_id: &str) -> Option<(&str, &str)> {
        self.item_locations
            .get(item_id)
            .map(|(host_id, port_id)| (host_id.as_str(), port_id.as_str()))
    }

    /// Immutable access to the port lease table.
    pub fn leases(&self) -> &PortLeaseTable {
        &self.leases
    }

    /// Mutable access to the port lease table.
    pub fn leases_mut(&mut self) -> &mut PortLeaseTable {
        &mut self.leases
    }

    /// Sets the open state (`0.0..=1.0`) for doors, windows, drawers, or lids.
    pub fn set_open(&mut self, host_id: &str, open_state01: f32) -> Result<f32, AtomicError> {
        if !open_state01.is_finite() {
            return Err(AtomicError::InvalidValue(
                "open_state01 must be finite".to_string(),
            ));
        }
        let host = self
            .hosts
            .get_mut(host_id)
            .ok_or_else(|| AtomicError::HostNotFound(host_id.to_string()))?;
        let can_open = host.has_port_kind(&AtomicPortKind::Door)
            || host.has_port_kind(&AtomicPortKind::Storage)
            || host.has_port_kind(&AtomicPortKind::Control);
        if !can_open {
            return Err(AtomicError::HostMissingCapability {
                host_id: host_id.to_string(),
                capability: "openable (door/storage/control)",
            });
        }
        host.open_state01 = open_state01.clamp(0.0, 1.0);
        Ok(host.open_state01)
    }

    /// Toggles an openable host between closed (`0.0`) and fully open (`1.0`).
    pub fn toggle_open(&mut self, host_id: &str) -> Result<f32, AtomicError> {
        let next = {
            let host = self
                .hosts
                .get(host_id)
                .ok_or_else(|| AtomicError::HostNotFound(host_id.to_string()))?;
            if host.open_state01 >= 0.5 {
                0.0
            } else {
                1.0
            }
        };
        self.set_open(host_id, next)
    }

    /// Adds fuel units to a fireplace, hearth, forge, or fuel-bearing light host.
    pub fn add_fuel(&mut self, host_id: &str, amount: f32) -> Result<f32, AtomicError> {
        if !amount.is_finite() || amount <= 0.0 {
            return Err(AtomicError::InvalidValue(
                "fuel amount must be finite and positive".to_string(),
            ));
        }
        let host = self
            .hosts
            .get_mut(host_id)
            .ok_or_else(|| AtomicError::HostNotFound(host_id.to_string()))?;
        let supports_fuel = host.has_port_kind(&AtomicPortKind::Fuel)
            || host.has_port_kind(&AtomicPortKind::Light);
        if !supports_fuel {
            return Err(AtomicError::HostMissingCapability {
                host_id: host_id.to_string(),
                capability: "fuel_or_light",
            });
        }
        host.fuel_units += amount;
        Ok(host.fuel_units)
    }

    /// Ignites a light/fireplace host. If the host declares a `Fuel` port,
    /// `fuel_units` must be greater than zero before ignition succeeds.
    pub fn ignite(&mut self, host_id: &str) -> Result<bool, AtomicError> {
        let host = self
            .hosts
            .get_mut(host_id)
            .ok_or_else(|| AtomicError::HostNotFound(host_id.to_string()))?;
        let has_light = host.has_port_kind(&AtomicPortKind::Light);
        let has_fuel = host.has_port_kind(&AtomicPortKind::Fuel);
        if !has_light && !has_fuel {
            return Err(AtomicError::HostMissingCapability {
                host_id: host_id.to_string(),
                capability: "light_or_fuel",
            });
        }
        if has_fuel && host.fuel_units <= 0.0 {
            return Err(AtomicError::InsufficientFuel {
                host_id: host_id.to_string(),
            });
        }
        host.lit = true;
        Ok(host.lit)
    }

    /// Extinguishes a lit host.
    pub fn extinguish(&mut self, host_id: &str) -> Result<bool, AtomicError> {
        let host = self
            .hosts
            .get_mut(host_id)
            .ok_or_else(|| AtomicError::HostNotFound(host_id.to_string()))?;
        host.lit = false;
        Ok(host.lit)
    }

    /// Seats an actor on a `Seat` (or `Rest`) port by acquiring an exclusive lease.
    pub fn sit(
        &mut self,
        host_id: &str,
        port_id: &str,
        actor_id: &str,
        now_tick: u64,
        ttl_ticks: u64,
    ) -> Result<PortLease, AtomicError> {
        let host = self
            .hosts
            .get(host_id)
            .ok_or_else(|| AtomicError::HostNotFound(host_id.to_string()))?;
        let port = host
            .get_port(port_id)
            .ok_or_else(|| AtomicError::PortNotFound {
                host_id: host_id.to_string(),
                port_id: port_id.to_string(),
            })?;
        if !matches!(port.kind, AtomicPortKind::Seat | AtomicPortKind::Rest) {
            return Err(AtomicError::UnsupportedPortKind {
                host_id: host_id.to_string(),
                port_id: port_id.to_string(),
                kind: port.kind.clone(),
            });
        }
        self.leases
            .acquire(host_id, port_id, actor_id, now_tick, ttl_ticks)
    }

    /// Releases a seat lease held by `actor_id`.
    pub fn leave_seat(&mut self, lease_id: u64, actor_id: &str) -> Result<PortLease, AtomicError> {
        self.leases.release(lease_id, actor_id)
    }

    /// Releases all leases held by `actor_id` when the actor disconnects.
    pub fn disconnect_actor(&mut self, actor_id: &str) -> Vec<PortLease> {
        self.leases.release_by_holder(actor_id)
    }

    /// Sweeps all leases expired at or before `now_tick`.
    pub fn sweep_expired_leases(&mut self, now_tick: u64) -> Vec<PortLease> {
        self.leases.sweep_expired(now_tick)
    }

    /// Places a registered item into a compatible item-bearing port after
    /// checking port kind, tag allow-list, slot capacity, and weight limit.
    pub fn place_item(
        &mut self,
        host_id: &str,
        port_id: &str,
        item_id: &str,
    ) -> Result<(), AtomicError> {
        if let Some((existing_host, existing_port)) = self.item_locations.get(item_id) {
            return Err(AtomicError::ItemAlreadyPlaced {
                item_id: item_id.to_string(),
                host_id: existing_host.clone(),
                port_id: existing_port.clone(),
            });
        }
        let item = self
            .items
            .get(item_id)
            .ok_or_else(|| AtomicError::ItemNotFound(item_id.to_string()))?;

        let host = self
            .hosts
            .get(host_id)
            .ok_or_else(|| AtomicError::HostNotFound(host_id.to_string()))?;
        let port = host
            .get_port(port_id)
            .ok_or_else(|| AtomicError::PortNotFound {
                host_id: host_id.to_string(),
                port_id: port_id.to_string(),
            })?;

        if !port.kind.supports_items() {
            return Err(AtomicError::UnsupportedPortKind {
                host_id: host_id.to_string(),
                port_id: port_id.to_string(),
                kind: port.kind.clone(),
            });
        }

        if !port.accepted_tags.is_empty()
            && !port.accepted_tags.iter().any(|tag| item.has_tag(tag))
        {
            return Err(AtomicError::TagMismatch {
                item_id: item_id.to_string(),
                host_id: host_id.to_string(),
                port_id: port_id.to_string(),
            });
        }

        if port.item_ids.len() >= port.capacity_slots {
            return Err(AtomicError::PortCapacityExceeded {
                host_id: host_id.to_string(),
                port_id: port_id.to_string(),
                capacity_slots: port.capacity_slots,
            });
        }

        if let Some(max_kg) = port.max_weight_kg {
            let current_kg: f32 = port
                .item_ids
                .iter()
                .filter_map(|id| self.items.get(id))
                .map(|existing| existing.weight_kg)
                .sum();
            if current_kg + item.weight_kg > max_kg + 1e-6 {
                return Err(AtomicError::WeightLimitExceeded {
                    host_id: host_id.to_string(),
                    port_id: port_id.to_string(),
                    current_kg,
                    added_kg: item.weight_kg,
                    max_kg,
                });
            }
        }

        let host_mut = self
            .hosts
            .get_mut(host_id)
            .ok_or_else(|| AtomicError::HostNotFound(host_id.to_string()))?;
        let port_mut = host_mut
            .get_port_mut(port_id)
            .ok_or_else(|| AtomicError::PortNotFound {
                host_id: host_id.to_string(),
                port_id: port_id.to_string(),
            })?;
        port_mut.item_ids.push(item_id.to_string());
        self.item_locations
            .insert(item_id.to_string(), (host_id.to_string(), port_id.to_string()));
        Ok(())
    }

    /// Takes an item out of the specified port and returns a copy of its state.
    pub fn take_item(
        &mut self,
        host_id: &str,
        port_id: &str,
        item_id: &str,
    ) -> Result<ItemInstance, AtomicError> {
        let host = self
            .hosts
            .get_mut(host_id)
            .ok_or_else(|| AtomicError::HostNotFound(host_id.to_string()))?;
        let port = host
            .get_port_mut(port_id)
            .ok_or_else(|| AtomicError::PortNotFound {
                host_id: host_id.to_string(),
                port_id: port_id.to_string(),
            })?;

        let Some(pos) = port.item_ids.iter().position(|id| id == item_id) else {
            return Err(AtomicError::ItemNotInPort {
                item_id: item_id.to_string(),
                host_id: host_id.to_string(),
                port_id: port_id.to_string(),
            });
        };
        port.item_ids.remove(pos);
        self.item_locations.remove(item_id);

        self.items
            .get(item_id)
            .cloned()
            .ok_or_else(|| AtomicError::ItemNotFound(item_id.to_string()))
    }
}
