
import {
  useEffect,
  useState,
} from "react";

import type {
  ReactNode,
  FormEvent,
} from "react";

import toast from "react-hot-toast";

import { Link } from "react-router-dom";

import {
  Building2,
  Layers,
  DoorOpen,
  MapPin,
  Plus,
  Search,
  Trash2,
  ChevronRight,
  ArrowLeft,
  RefreshCw,
  Loader2,
  Check,
  X,
  Info,
  AlertTriangle,
} from "lucide-react";

import DashboardLayout from "../../components/layout/DashboardLayout";

import {
  getBuildings,
  getFloors,
  getRooms,
} from "../../api/locationApi";

import type {
  Building,
  Floor,
  Room,
} from "../../api/locationApi";

import {
  adminCreateBuilding,
  adminDeleteBuilding,
  adminCreateFloor,
  adminDeleteFloor,
  adminCreateRoom,
  adminDeleteRoom,
} from "../../api/adminLocationApi";

/* ========================================
   SHARED STYLES
======================================== */

const cardClass =
  "min-w-0 rounded-lg border border-[var(--ct-border)] bg-[var(--ct-surface)]";

const inputClass =
  "w-full min-w-0 rounded-md border border-[var(--ct-border)] bg-[var(--ct-background)] px-3 py-2.5 text-sm text-[var(--ct-text)] outline-none placeholder:text-[var(--ct-muted)] focus:border-[var(--ct-muted)] disabled:cursor-not-allowed disabled:opacity-50";

const buttonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-[var(--ct-border)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--ct-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40";

/* ========================================
   TYPES
======================================== */

type LocationType =
  | "building"
  | "floor"
  | "room";

interface DeleteTarget {
  id: string;
  name: string;
  type: LocationType;
}

/* ========================================
   ERROR HELPER
======================================== */

function getErrorMessage(
  error: unknown,
  fallback: string
) {
  return (
    (
      error as {
        response?: {
          data?: {
            message?: string;
          };
        };
      }
    )?.response?.data?.message || fallback
  );
}

/* ========================================
   SEARCH FIELD
======================================== */

function SearchField({
  value,
  onChange,
  placeholder,
  disabled = false,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
}) {
  return (
    <div className="relative">

      <Search
        size={15}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ct-muted)]"
      />

      <input
        type="text"
        value={value}
        disabled={disabled}
        aria-label={placeholder}
        placeholder={placeholder}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className={`${inputClass} !pl-9 !pr-9 !text-xs`}
      />

      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ct-muted)] hover:text-[var(--ct-text)]"
        >
          <X size={13} />
        </button>
      )}

    </div>
  );
}

/* ========================================
   ADD LOCATION FORM
======================================== */

function AddLocationForm({
  value,
  onChange,
  onSubmit,
  placeholder,
  loading,
  disabled = false,
  type = "text",
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  loading: boolean;
  disabled?: boolean;
  type?: "text" | "number";
}) {

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      disabled ||
      loading ||
      !value.trim()
    ) {
      return;
    }

    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2"
    >

      <input
        type={type}
        min={type === "number" ? 0 : undefined}
        step={type === "number" ? 1 : undefined}
        value={value}
        disabled={disabled || loading}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className={inputClass}
      />

      <button
        type="submit"
        disabled={
          disabled ||
          loading ||
          !value.trim()
        }
        aria-label={`Add ${placeholder}`}
        className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[var(--ct-text)] px-3 text-xs font-medium text-[var(--ct-background)] transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
      >

        {loading ? (
          <Loader2
            size={15}
            className="animate-spin"
          />
        ) : (
          <Plus size={16} />
        )}

        Add

      </button>

    </form>
  );
}

/* ========================================
   LOCATION PANEL
======================================== */

function LocationPanel({
  title,
  subtitle,
  count,
  icon,
  children,
}: {
  title: string;
  subtitle: string;
  count: number;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={`${cardClass} overflow-hidden`}>

      <div className="flex items-start gap-3 border-b border-[var(--ct-border)] p-4">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">
          {icon}
        </div>

        <div className="min-w-0 flex-1">

          <h2 className="text-sm font-semibold">
            {title}
          </h2>

          <p className="mt-1 truncate text-xs text-[var(--ct-muted)]">
            {subtitle}
          </p>

        </div>

        <span className="rounded-md border border-[var(--ct-border)] px-2 py-1 text-xs tabular-nums text-[var(--ct-muted)]">
          {count}
        </span>

      </div>

      {children}

    </section>
  );
}

/* ========================================
   LOCATION LIST ITEM
======================================== */

function LocationItem({
  name,
  icon,
  selected = false,
  disabled = false,
  onSelect,
  onDelete,
}: {
  name: string;
  icon: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  onDelete: () => void;
}) {

  const content = (
    <>

      <span className="shrink-0 text-[var(--ct-muted)]">
        {icon}
      </span>

      <span className="min-w-0 flex-1 truncate text-sm font-medium">
        {name}
      </span>

      {selected && (
        <Check
          size={14}
          className="shrink-0 text-[var(--ct-text)]"
        />
      )}

      {onSelect && (
        <ChevronRight
          size={14}
          className="shrink-0 text-[var(--ct-muted)]"
        />
      )}

    </>
  );

  return (
    <div
      className={`group flex items-center gap-1 rounded-md border transition-colors ${
        selected
          ? "border-[var(--ct-border)] bg-[var(--ct-active)]"
          : "border-transparent hover:bg-[var(--ct-surface-hover)]"
      }`}
    >

      {onSelect ? (
        <button
          type="button"
          disabled={disabled}
          aria-pressed={selected}
          onClick={onSelect}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 px-3 py-3 text-left disabled:cursor-not-allowed"
        >
          {content}
        </button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-2 px-3 py-3">
          {content}
        </div>
      )}

      <button
        type="button"
        disabled={disabled}
        title={`Delete ${name}`}
        aria-label={`Delete ${name}`}
        onClick={onDelete}
        className="mr-2 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--ct-muted)] transition-colors hover:bg-red-500/10 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Trash2 size={15} />
      </button>

    </div>
  );
}

/* ========================================
   EMPTY STATE
======================================== */

function LocationEmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[230px] flex-col items-center justify-center px-5 py-8 text-center">

      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-[var(--ct-border)] bg-[var(--ct-active)] text-[var(--ct-muted)]">
        {icon}
      </div>

      <p className="text-sm font-medium">
        {title}
      </p>

      <p className="mt-2 max-w-[220px] text-xs leading-5 text-[var(--ct-muted)]">
        {description}
      </p>

    </div>
  );
}

/* ========================================
   LOADING STATE
======================================== */

function PanelLoading() {
  return (
    <div className="flex min-h-[230px] items-center justify-center gap-2 text-xs text-[var(--ct-muted)]">

      <Loader2
        size={18}
        className="animate-spin"
      />

      Loading locations...

    </div>
  );
}

/* ========================================
   MAIN COMPONENT
======================================== */

export default function ManageLocations() {

  /* BUILDINGS */

  const [buildings, setBuildings] =
    useState<Building[]>([]);

  const [selectedBuildingId, setSelectedBuildingId] =
    useState("");

  const [newBuildingName, setNewBuildingName] =
    useState("");

  const [buildingSearch, setBuildingSearch] =
    useState("");

  const [buildingsLoading, setBuildingsLoading] =
    useState(true);

  const [buildingLoading, setBuildingLoading] =
    useState(false);

  /* FLOORS */

  const [floors, setFloors] =
    useState<Floor[]>([]);

  const [selectedFloorId, setSelectedFloorId] =
    useState("");

  const [newFloorNumber, setNewFloorNumber] =
    useState("");

  const [floorSearch, setFloorSearch] =
    useState("");

  const [floorsLoading, setFloorsLoading] =
    useState(false);

  const [floorLoading, setFloorLoading] =
    useState(false);

  /* ROOMS */

  const [rooms, setRooms] =
    useState<Room[]>([]);

  const [newRoomNumber, setNewRoomNumber] =
    useState("");

  const [roomSearch, setRoomSearch] =
    useState("");

  const [roomsLoading, setRoomsLoading] =
    useState(false);

  const [roomLoading, setRoomLoading] =
    useState(false);

  /* REFRESH AND DELETE */

  const [buildingVersion, setBuildingVersion] =
    useState(0);

  const [floorVersion, setFloorVersion] =
    useState(0);

  const [roomVersion, setRoomVersion] =
    useState(0);

  const [deleteTarget, setDeleteTarget] =
    useState<DeleteTarget | null>(null);

  const [deleting, setDeleting] =
    useState(false);

  const busy =
    buildingLoading ||
    floorLoading ||
    roomLoading ||
    deleting;

  /* ========================================
     LOAD BUILDINGS
  ======================================== */

  useEffect(() => {
    let active = true;

    setBuildingsLoading(true);

    getBuildings()
      .then((data) => {
        if (!active) return;

        setBuildings(data);
      })
      .catch(() => {
        if (active) {
          toast.error("Failed to load buildings");
        }
      })
      .finally(() => {
        if (active) {
          setBuildingsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [buildingVersion]);

  /* ========================================
     LOAD FLOORS
  ======================================== */

  useEffect(() => {
    let active = true;

    if (!selectedBuildingId) {
      setFloors([]);
      setFloorsLoading(false);
      return;
    }

    setFloorsLoading(true);

    getFloors(selectedBuildingId)
      .then((data) => {
        if (!active) return;

        setFloors(data);
      })
      .catch(() => {
        if (active) {
          toast.error("Failed to load floors");
        }
      })
      .finally(() => {
        if (active) {
          setFloorsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedBuildingId, floorVersion]);

  /* ========================================
     LOAD ROOMS
  ======================================== */

  useEffect(() => {
    let active = true;

    if (!selectedFloorId) {
      setRooms([]);
      setRoomsLoading(false);
      return;
    }

    setRoomsLoading(true);

    getRooms(selectedFloorId)
      .then((data) => {
        if (!active) return;

        setRooms(data);
      })
      .catch(() => {
        if (active) {
          toast.error("Failed to load rooms");
        }
      })
      .finally(() => {
        if (active) {
          setRoomsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedFloorId, roomVersion]);

  /* ========================================
     SELECT BUILDING
  ======================================== */

  const selectBuilding = (id: string) => {
    if (busy) return;

    const nextId =
      selectedBuildingId === id ? "" : id;

    setSelectedBuildingId(nextId);
    setSelectedFloorId("");

    setFloors([]);
    setRooms([]);

    setFloorsLoading(Boolean(nextId));
    setRoomsLoading(false);

    setFloorSearch("");
    setRoomSearch("");

    setNewFloorNumber("");
    setNewRoomNumber("");
  };

  /* ========================================
     SELECT FLOOR
  ======================================== */

  const selectFloor = (id: string) => {
    if (busy) return;

    const nextId =
      selectedFloorId === id ? "" : id;

    setSelectedFloorId(nextId);
    setRooms([]);

    setRoomsLoading(Boolean(nextId));

    setRoomSearch("");
    setNewRoomNumber("");
  };

  /* ========================================
     REFRESH ALL
  ======================================== */

  const refreshLocations = () => {
    setBuildingVersion((value) => value + 1);
    setFloorVersion((value) => value + 1);
    setRoomVersion((value) => value + 1);
  };

  /* ========================================
     ADD BUILDING
  ======================================== */

  const handleAddBuilding = async () => {
    const name = newBuildingName.trim();

    if (!name || busy) return;

    setBuildingLoading(true);

    try {
      await adminCreateBuilding(name);

      setNewBuildingName("");

      setBuildingVersion(
        (value) => value + 1
      );

      toast.success("Building added!");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to add building"
        )
      );
    } finally {
      setBuildingLoading(false);
    }
  };

  /* ========================================
     ADD FLOOR
  ======================================== */

  const handleAddFloor = async () => {
    if (
      !selectedBuildingId ||
      !newFloorNumber.trim() ||
      busy
    ) {
      return;
    }

    const number = Number(newFloorNumber);

    if (
      !Number.isInteger(number) ||
      number < 0
    ) {
      toast.error(
        "Enter a valid floor number"
      );

      return;
    }

    setFloorLoading(true);

    try {
      await adminCreateFloor(
        selectedBuildingId,
        number
      );

      setNewFloorNumber("");

      setFloorVersion(
        (value) => value + 1
      );

      toast.success("Floor added!");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to add floor"
        )
      );
    } finally {
      setFloorLoading(false);
    }
  };

  /* ========================================
     ADD ROOM
  ======================================== */

  const handleAddRoom = async () => {
    const number = newRoomNumber.trim();

    if (
      !selectedFloorId ||
      !number ||
      busy
    ) {
      return;
    }

    setRoomLoading(true);

    try {
      await adminCreateRoom(
        selectedFloorId,
        number
      );

      setNewRoomNumber("");

      setRoomVersion(
        (value) => value + 1
      );

      toast.success("Room added!");
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          "Failed to add room"
        )
      );
    } finally {
      setRoomLoading(false);
    }
  };

  /* ========================================
     DELETE LOCATION
  ======================================== */

  const handleDelete = async () => {
    if (!deleteTarget || busy) return;

    const { id, type } = deleteTarget;

    setDeleting(true);

    try {

      if (type === "building") {

        await adminDeleteBuilding(id);

        if (selectedBuildingId === id) {
          setSelectedBuildingId("");
          setSelectedFloorId("");

          setFloors([]);
          setRooms([]);

          setFloorSearch("");
          setRoomSearch("");

          setNewFloorNumber("");
          setNewRoomNumber("");
        }

        setBuildingVersion(
          (value) => value + 1
        );

      } else if (type === "floor") {

        await adminDeleteFloor(id);

        if (selectedFloorId === id) {
          setSelectedFloorId("");
          setRooms([]);
          setRoomSearch("");
          setNewRoomNumber("");
        }

        setFloorVersion(
          (value) => value + 1
        );

      } else {

        await adminDeleteRoom(id);

        setRoomVersion(
          (value) => value + 1
        );

      }

      toast.success(
        `${type.charAt(0).toUpperCase()}${type.slice(1)} deleted`
      );

      setDeleteTarget(null);

    } catch (error) {

      toast.error(
        getErrorMessage(
          error,
          `Failed to delete ${type}. It may have linked issues.`
        )
      );

    } finally {
      setDeleting(false);
    }
  };

  /* ========================================
     MODAL KEYBOARD CONTROL
  ======================================== */

  useEffect(() => {
    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (
        event.key === "Escape" &&
        !deleting
      ) {
        setDeleteTarget(null);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [deleting]);

  /* ========================================
     SELECTED LOCATIONS
  ======================================== */

  const selectedBuilding = buildings.find(
    (building) =>
      building.id === selectedBuildingId
  );

  const selectedFloor = floors.find(
    (floor) =>
      floor.id === selectedFloorId
  );

  /* ========================================
     FILTERED LOCATIONS
  ======================================== */

  const filteredBuildings = buildings.filter(
    (building) =>
      building.name
        .toLowerCase()
        .includes(
          buildingSearch.trim().toLowerCase()
        )
  );

  const filteredFloors = [...floors]
    .sort((a, b) => a.number - b.number)
    .filter((floor) =>
      `Floor ${floor.number}`
        .toLowerCase()
        .includes(
          floorSearch.trim().toLowerCase()
        )
    );

  const filteredRooms = rooms.filter(
    (room) =>
      String(room.number)
        .toLowerCase()
        .includes(
          roomSearch.trim().toLowerCase()
        )
  );

  /* ========================================
     STATISTICS
  ======================================== */

  const statistics = [
    {
      title: "Buildings",
      value: buildings.length,
      description: "Registered campus buildings",
      icon: Building2,
    },

    {
      title: "Floors in building",
      value: floors.length,
      description:
        selectedBuilding?.name ||
        "Select a building",
      icon: Layers,
    },

    {
      title: "Rooms on floor",
      value: rooms.length,
      description: selectedFloor
        ? `Floor ${selectedFloor.number}`
        : "Select a floor",
      icon: DoorOpen,
    },

    {
      title: "Selected building",
      value:
        selectedBuilding?.name ||
        "None",
      description: "Current location",
      icon: MapPin,
    },
  ];

  const refreshing =
    buildingsLoading ||
    floorsLoading ||
    roomsLoading;

  /* ========================================
     PAGE INTERFACE
  ======================================== */

  return (
    <DashboardLayout>

      <div className="mx-auto max-w-7xl space-y-6 text-[var(--ct-text)]">

        {/* PAGE HEADER */}

        <header>

          <Link
            to="/admin"
            className="mb-4 inline-flex items-center gap-2 text-xs font-medium text-[var(--ct-muted)] hover:text-[var(--ct-text)]"
          >
            <ArrowLeft size={14} />

            Back to dashboard
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-4">

            <div>

              <p className="mb-2 text-xs font-medium text-[var(--ct-primary)]">
                Admin Workspace / Location Management
              </p>

              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Manage campus locations
              </h1>

              <p className="mt-2 text-sm leading-6 text-[var(--ct-muted)]">
                Organize and manage buildings, floors
                and rooms across your campus.
              </p>

            </div>

            <button
              type="button"
              onClick={refreshLocations}
              disabled={refreshing || busy}
              className={`${buttonClass} bg-[var(--ct-surface)]`}
            >

              <RefreshCw
                size={15}
                className={
                  refreshing
                    ? "animate-spin"
                    : ""
                }
              />

              Refresh

            </button>

          </div>
        </header>

        {/* ========================================
            STATISTIC CARDS
        ======================================== */}

        <section className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">

          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <article
                key={stat.title}
                className={`${cardClass} p-4 md:p-5`}
              >

                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--ct-active)] text-[var(--ct-muted)]">

                  <Icon
                    size={19}
                    strokeWidth={1.8}
                  />

                </div>

                <p className="mt-4 text-xs font-medium text-[var(--ct-muted)] sm:text-sm">
                  {stat.title}
                </p>

                <h2
                  title={String(stat.value)}
                  className={`mt-1 truncate font-semibold tracking-tight ${
                    typeof stat.value === "number"
                      ? "text-2xl tabular-nums md:text-3xl"
                      : "text-lg md:text-xl"
                  }`}
                >
                  {stat.value}
                </h2>

                <p className="mt-2 hidden truncate text-xs text-[var(--ct-muted)] sm:block">
                  {stat.description}
                </p>

              </article>
            );
          })}

        </section>

        {/* ========================================
            LOCATION BREADCRUMB
        ======================================== */}

        <section className={`${cardClass} flex flex-wrap items-center justify-between gap-3 px-4 py-3`}>

          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">

            <MapPin
              size={15}
              className="text-[var(--ct-muted)]"
            />

            <span className="text-[var(--ct-muted)]">
              Campus
            </span>

            {selectedBuilding && (
              <>

                <ChevronRight
                  size={13}
                  className="text-[var(--ct-muted)]"
                />

                <span className="font-medium">
                  {selectedBuilding.name}
                </span>

              </>
            )}

            {selectedFloor && (
              <>

                <ChevronRight
                  size={13}
                  className="text-[var(--ct-muted)]"
                />

                <span className="font-medium">
                  Floor {selectedFloor.number}
                </span>

              </>
            )}

          </div>

          <span className="text-xs text-[var(--ct-muted)]">
            Location hierarchy
          </span>

        </section>

        {/* ========================================
            THREE COLUMN LOCATION MANAGER
        ======================================== */}

        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">

          {/* ========================================
              BUILDINGS
          ======================================== */}

          <LocationPanel
            title="Buildings"
            subtitle="Manage campus buildings"
            count={buildings.length}
            icon={<Building2 size={18} />}
          >

            <div className="space-y-3 border-b border-[var(--ct-border)] p-4">

              <AddLocationForm
                value={newBuildingName}
                onChange={setNewBuildingName}
                onSubmit={handleAddBuilding}
                placeholder="Building name"
                loading={buildingLoading}
                disabled={busy}
              />

              <SearchField
                value={buildingSearch}
                onChange={setBuildingSearch}
                placeholder="Search buildings..."
              />

            </div>

            <div className="min-h-[320px] max-h-[460px] space-y-1 overflow-y-auto p-2">

              {buildingsLoading ? (

                <PanelLoading />

              ) : filteredBuildings.length === 0 ? (

                <LocationEmptyState
                  icon={<Building2 size={23} />}
                  title={
                    buildingSearch
                      ? "No matching buildings"
                      : "No buildings yet"
                  }
                  description={
                    buildingSearch
                      ? "Try a different search term."
                      : "Add your first campus building using the field above."
                  }
                />

              ) : (

                filteredBuildings.map((building) => (

                  <LocationItem
                    key={building.id}
                    name={building.name}
                    icon={<Building2 size={16} />}
                    selected={
                      selectedBuildingId === building.id
                    }
                    disabled={busy}
                    onSelect={() =>
                      selectBuilding(building.id)
                    }
                    onDelete={() =>
                      setDeleteTarget({
                        id: building.id,
                        name: building.name,
                        type: "building",
                      })
                    }
                  />

                ))

              )}

            </div>

            <div className="border-t border-[var(--ct-border)] px-4 py-3 text-xs text-[var(--ct-muted)]">

              {filteredBuildings.length} of{" "}
              {buildings.length} buildings

            </div>

          </LocationPanel>

          {/* ========================================
              FLOORS
          ======================================== */}

          <LocationPanel
            title="Floors"
            subtitle={
              selectedBuilding?.name ||
              "Select a building"
            }
            count={floors.length}
            icon={<Layers size={18} />}
          >

            <div className="space-y-3 border-b border-[var(--ct-border)] p-4">

              <AddLocationForm
                type="number"
                value={newFloorNumber}
                onChange={setNewFloorNumber}
                onSubmit={handleAddFloor}
                placeholder="Floor number"
                loading={floorLoading}
                disabled={
                  !selectedBuildingId ||
                  busy ||
                  floorsLoading
                }
              />

              <SearchField
                value={floorSearch}
                onChange={setFloorSearch}
                placeholder="Search floors..."
                disabled={!selectedBuildingId}
              />

            </div>

            <div className="min-h-[320px] max-h-[460px] space-y-1 overflow-y-auto p-2">

              {!selectedBuildingId ? (

                <LocationEmptyState
                  icon={<Layers size={23} />}
                  title="Select a building"
                  description="Choose a building to view and manage its floors."
                />

              ) : floorsLoading ? (

                <PanelLoading />

              ) : filteredFloors.length === 0 ? (

                <LocationEmptyState
                  icon={<Layers size={23} />}
                  title={
                    floorSearch
                      ? "No matching floors"
                      : "No floors yet"
                  }
                  description={
                    floorSearch
                      ? "Try a different floor number."
                      : "Add a floor to the selected building."
                  }
                />

              ) : (

                filteredFloors.map((floor) => (

                  <LocationItem
                    key={floor.id}
                    name={
                      floor.number === 0
                        ? "Floor 0 (Ground)"
                        : `Floor ${floor.number}`
                    }
                    icon={<Layers size={16} />}
                    selected={
                      selectedFloorId === floor.id
                    }
                    disabled={busy}
                    onSelect={() =>
                      selectFloor(floor.id)
                    }
                    onDelete={() =>
                      setDeleteTarget({
                        id: floor.id,
                        name: `Floor ${floor.number}`,
                        type: "floor",
                      })
                    }
                  />

                ))

              )}

            </div>

            <div className="border-t border-[var(--ct-border)] px-4 py-3 text-xs text-[var(--ct-muted)]">

              {filteredFloors.length} of{" "}
              {floors.length} floors

            </div>

          </LocationPanel>

          {/* ========================================
              ROOMS
          ======================================== */}

          <LocationPanel
            title="Rooms"
            subtitle={
              selectedFloor
                ? `Floor ${selectedFloor.number}`
                : "Select a floor"
            }
            count={rooms.length}
            icon={<DoorOpen size={18} />}
          >

            <div className="space-y-3 border-b border-[var(--ct-border)] p-4">

              <AddLocationForm
                value={newRoomNumber}
                onChange={setNewRoomNumber}
                onSubmit={handleAddRoom}
                placeholder="Room number"
                loading={roomLoading}
                disabled={
                  !selectedFloorId ||
                  busy ||
                  roomsLoading
                }
              />

              <SearchField
                value={roomSearch}
                onChange={setRoomSearch}
                placeholder="Search rooms..."
                disabled={!selectedFloorId}
              />

            </div>

            <div className="min-h-[320px] max-h-[460px] space-y-1 overflow-y-auto p-2">

              {!selectedFloorId ? (

                <LocationEmptyState
                  icon={<DoorOpen size={23} />}
                  title="Select a floor"
                  description="Choose a floor to view and manage its rooms."
                />

              ) : roomsLoading ? (

                <PanelLoading />

              ) : filteredRooms.length === 0 ? (

                <LocationEmptyState
                  icon={<DoorOpen size={23} />}
                  title={
                    roomSearch
                      ? "No matching rooms"
                      : "No rooms yet"
                  }
                  description={
                    roomSearch
                      ? "Try a different room number."
                      : "Add a room to the selected floor."
                  }
                />

              ) : (

                filteredRooms.map((room) => (

                  <LocationItem
                    key={room.id}
                    name={`Room ${room.number}`}
                    icon={<DoorOpen size={16} />}
                    disabled={busy}
                    onDelete={() =>
                      setDeleteTarget({
                        id: room.id,
                        name: `Room ${room.number}`,
                        type: "room",
                      })
                    }
                  />

                ))

              )}

            </div>

            <div className="border-t border-[var(--ct-border)] px-4 py-3 text-xs text-[var(--ct-muted)]">

              {filteredRooms.length} of{" "}
              {rooms.length} rooms

            </div>

          </LocationPanel>

        </div>

        {/* ========================================
            INFORMATION SECTION
        ======================================== */}

        <section className={`${cardClass} flex items-start gap-3 p-4`}>

          <Info
            size={18}
            className="mt-0.5 shrink-0 text-[var(--ct-muted)]"
          />

          <div>

            <h3 className="text-sm font-medium">
              Managing campus infrastructure
            </h3>

            <p className="mt-1 text-xs leading-6 text-[var(--ct-muted)]">
              Select a building to manage its floors,
              then select a floor to manage its rooms.
              Locations linked to existing campus issues
              may not be available for deletion.
            </p>

          </div>

        </section>

        {/* FOOTER */}

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--ct-border)] py-4 text-xs text-[var(--ct-muted)]">

          <div className="flex items-center gap-2">

            <MapPin size={14} />

            CampusTrack Location Management

          </div>

          <span>
            Campus Service Management System
          </span>

        </footer>

      </div>

      {/* ========================================
          DELETE CONFIRMATION MODAL
      ======================================== */}

      {deleteTarget && (

        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!deleting) {
              setDeleteTarget(null);
            }
          }}
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-location-title"
            onClick={(event) =>
              event.stopPropagation()
            }
            className={`${cardClass} w-full max-w-md text-[var(--ct-text)]`}
          >

            <div className="p-6">

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-red-500/10 text-red-500">

                <AlertTriangle
                  size={24}
                  strokeWidth={1.7}
                />

              </div>

              <h2
                id="delete-location-title"
                className="text-lg font-semibold tracking-tight"
              >
                Delete {deleteTarget.type}?
              </h2>

              <p className="mt-3 text-sm leading-6 text-[var(--ct-muted)]">

                Are you sure you want to delete{" "}

                <span className="font-medium text-[var(--ct-text)]">
                  {deleteTarget.name}
                </span>

                ?

              </p>

              {deleteTarget.type !== "room" && (

                <div className="mt-4 rounded-md border border-red-500/20 bg-red-500/5 p-3 text-xs leading-6 text-red-600 dark:text-red-400">

                  {deleteTarget.type === "building"
                    ? "Deleting this building may also remove its associated floors and rooms."
                    : "Deleting this floor may also remove its associated rooms."}

                </div>

              )}

              <p className="mt-3 text-xs text-[var(--ct-muted)]">
                This action cannot be undone.
              </p>

            </div>

            <div className="flex justify-end gap-2 border-t border-[var(--ct-border)] px-6 py-4">

              <button
                type="button"
                disabled={deleting}
                onClick={() =>
                  setDeleteTarget(null)
                }
                className={buttonClass}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {deleting ? (

                  <Loader2
                    size={14}
                    className="animate-spin"
                  />

                ) : (

                  <Trash2 size={14} />

                )}

                {deleting
                  ? "Deleting..."
                  : "Delete location"}

              </button>

            </div>

          </section>

        </div>

      )}

    </DashboardLayout>
  );
}
