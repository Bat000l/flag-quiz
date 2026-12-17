import { useEffect, useRef, useState, type DragEvent } from "react";
import { GeoJSON, MapContainer, Marker, useMap, ZoomControl } from "react-leaflet";
import type { Feature, FeatureCollection } from "geojson";
import { divIcon, Path, svg, type LatLngBoundsExpression, type PathOptions } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Coordinates, CountryCode } from "@shared/types";
import { isRecord } from "../utils/guards";

/** Couleur d'un pays mis en évidence après une réponse. */
export type CountryHighlight = "correct" | "wrong";

/** Pays à colorer, indexés par code. Un pays absent garde la couleur par défaut. */
export type Highlights = Partial<Record<CountryCode, CountryHighlight>>;

/** Drapeau posé sur la carte, à taille fixe quel que soit le zoom. */
export interface PlacedFlag {
  key: string;
  flagUrl: string;
  code: CountryCode;
  center: Coordinates;
  status: CountryHighlight;
}

/** Type de donnée glissée que la carte accepte : l'indice de la question du drapeau, en texte. */
export const FLAG_DRAG_TYPE = "application/x-flag-question";

/** Propriétés de {@link WorldMap}. */
export interface WorldMapProps {
  /** Appelée au clic sur un pays. Sans elle, la carte n'est pas cliquable. */
  onCountryClick?: ((code: CountryCode, clicked: Coordinates) => void) | undefined;
  /** Appelée quand un drapeau glissé est lâché sur un pays. Sans elle, la carte refuse les drapeaux. */
  onFlagDrop?: ((code: CountryCode, questionIndex: number) => void) | undefined;
  highlights?: Highlights;
  flags?: PlacedFlag[];
}

type MapData = { status: "loading" } | { status: "error" } | { status: "ready"; data: FeatureCollection };

interface CountryLayer {
  hover: () => void;
  reset: () => void;
}

const COLORS = {
  land: "#fdfaf3",
  border: "#8a9bb0",
  hover: "#fcd34d",
  correct: "#4ade80",
  wrong: "#f87171",
} as const satisfies Record<"land" | "border" | "hover" | CountryHighlight, string>;

const WORLD: LatLngBoundsExpression = [
  [-58, -180],
  [84, 180],
];

const FLAG_WIDTH_PX = 24;
const FLAG_HEIGHT_PX = 16;

const renderer = svg({ padding: 1 });

function isFeatureCollection(value: unknown): value is FeatureCollection {
  return isRecord(value) && value.type === "FeatureCollection" && Array.isArray(value.features);
}

function countryCodeOf(feature: Feature | undefined): CountryCode | null {
  const properties: unknown = feature?.properties;
  return isRecord(properties) && typeof properties.code === "string" ? properties.code : null;
}

function flagIcon(flag: PlacedFlag) {
  const img = document.createElement("img");
  img.src = flag.flagUrl;
  img.alt = "";
  img.draggable = false;
  return divIcon({
    html: img,
    className: `placed-flag placed-flag-${flag.status}`,
    iconSize: [FLAG_WIDTH_PX, FLAG_HEIGHT_PX],
    iconAnchor: [FLAG_WIDTH_PX / 2, FLAG_HEIGHT_PX / 2],
  });
}

function countryCodeAt(x: number, y: number): CountryCode | null {
  for (const element of document.elementsFromPoint(x, y)) {
    const code = element.getAttribute("data-code");
    if (code) return code;
  }
  return null;
}

function FitWorld() {
  const map = useMap();

  useEffect(() => {
    const fit = () => {
      map.setMinZoom(0);
      const zoom = map.getBoundsZoom(WORLD);
      map.fitBounds(WORLD, { animate: false });
      map.setMinZoom(zoom);
    };
    fit();
    map.on("resize", fit);
    return () => {
      map.off("resize", fit);
    };
  }, [map]);

  return null;
}

/**
 * Carte du monde dessinée à partir de `public/data/countries.geojson` : cliquable, cible de drapeaux
 * glissés, et capable d'afficher des drapeaux posés sur les pays.
 */
export default function WorldMap({ onCountryClick, onFlagDrop, highlights = {}, flags = [] }: WorldMapProps) {
  const [mapData, setMapData] = useState<MapData>({ status: "loading" });
  const clickHandler = useRef(onCountryClick);
  const dropHandler = useRef(onFlagDrop);
  const layers = useRef(new Map<CountryCode, CountryLayer>());
  const dragHover = useRef<CountryCode | null>(null);

  useEffect(() => {
    clickHandler.current = onCountryClick;
    dropHandler.current = onFlagDrop;
  });

  useEffect(() => {
    fetch("/data/countries.geojson")
      .then((res): Promise<unknown> => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => setMapData(isFeatureCollection(json) ? { status: "ready", data: json } : { status: "error" }))
      .catch(() => setMapData({ status: "error" }));
  }, []);

  if (mapData.status === "error") return <p className="map-status">Impossible de charger la carte.</p>;
  if (mapData.status === "loading") return <p className="map-status">Chargement de la carte…</p>;

  const styleFor = (feature?: Feature): PathOptions => {
    const code = countryCodeOf(feature);
    const highlight = code === null ? undefined : highlights[code];
    return {
      fillColor: highlight ? COLORS[highlight] : COLORS.land,
      fillOpacity: 1,
      color: COLORS.border,
      weight: 0.7,
    };
  };

  const setDragHover = (code: CountryCode | null) => {
    if (code === dragHover.current) return;
    if (dragHover.current !== null) layers.current.get(dragHover.current)?.reset();
    if (code !== null) layers.current.get(code)?.hover();
    dragHover.current = code;
  };

  const acceptsDrag = (event: DragEvent) =>
    dropHandler.current !== undefined && event.dataTransfer.types.includes(FLAG_DRAG_TYPE);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!acceptsDrag(event)) return;
    const code = countryCodeAt(event.clientX, event.clientY);
    setDragHover(code);
    if (code === null) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
      setDragHover(null);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    setDragHover(null);
    if (!acceptsDrag(event)) return;
    event.preventDefault();
    const code = countryCodeAt(event.clientX, event.clientY);
    const questionIndex = Number.parseInt(event.dataTransfer.getData(FLAG_DRAG_TYPE), 10);
    if (code !== null && Number.isInteger(questionIndex)) dropHandler.current?.(code, questionIndex);
  };

  return (
    <div className="map-drop-zone" onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
      <MapContainer
        className="world-map"
        bounds={WORLD}
        maxBounds={WORLD}
        maxBoundsViscosity={1}
        maxZoom={7}
        zoomSnap={0.1}
        zoomDelta={0.5}
        renderer={renderer}
        zoomControl={false}
        attributionControl={false}
      >
        <FitWorld />
        <ZoomControl position="bottomright" zoomInTitle="Zoomer" zoomOutTitle="Dézoomer" />
        <GeoJSON
          key={JSON.stringify(highlights)}
          data={mapData.data}
          filter={(feature) => {
            const code = countryCodeOf(feature);
            return code !== null && code !== "AQ";
          }}
          style={styleFor}
          onEachFeature={(feature, layer) => {
            const code = countryCodeOf(feature);
            if (code === null || !(layer instanceof Path)) return;
            const hover = () => {
              if (!highlights[code]) layer.setStyle({ fillColor: COLORS.hover });
            };
            const reset = () => layer.setStyle(styleFor(feature));
            layers.current.set(code, { hover, reset });
            layer.on({
              add: () => layer.getElement()?.setAttribute("data-code", code),
              click: (event) => clickHandler.current?.(code, { lat: event.latlng.lat, lng: event.latlng.lng }),
              mouseover: () => {
                if (clickHandler.current) hover();
              },
              mouseout: reset,
            });
          }}
        />
        {flags.map((flag) => (
          <Marker
            key={flag.key}
            position={[flag.center.lat, flag.center.lng]}
            icon={flagIcon(flag)}
            interactive={false}
            keyboard={false}
          />
        ))}
      </MapContainer>
    </div>
  );
}
