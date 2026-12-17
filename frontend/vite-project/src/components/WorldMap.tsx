import { useEffect, useRef, useState } from "react";
import { GeoJSON, MapContainer, useMap, ZoomControl } from "react-leaflet";
import type { Feature, FeatureCollection } from "geojson";
import { Path, svg, type LatLngBoundsExpression, type PathOptions } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Coordinates, CountryCode } from "@shared/types";
import { isRecord } from "../utils/guards";

/** Couleur d'un pays mis en évidence après une réponse. */
export type CountryHighlight = "correct" | "wrong";

/** Pays à colorer, indexés par code. Un pays absent garde la couleur par défaut. */
export type Highlights = Partial<Record<CountryCode, CountryHighlight>>;

/** Propriétés de {@link WorldMap}. */
export interface WorldMapProps {
  /** Appelée au clic sur un pays. Sans elle, la carte n'est pas cliquable. */
  onCountryClick?: ((code: CountryCode, clicked: Coordinates) => void) | undefined;
  highlights?: Highlights;
}

type MapData = { status: "loading" } | { status: "error" } | { status: "ready"; data: FeatureCollection };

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

const renderer = svg({ padding: 1 });

function isFeatureCollection(value: unknown): value is FeatureCollection {
  return isRecord(value) && value.type === "FeatureCollection" && Array.isArray(value.features);
}

function countryCodeOf(feature: Feature | undefined): CountryCode | null {
  const properties: unknown = feature?.properties;
  return isRecord(properties) && typeof properties.code === "string" ? properties.code : null;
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

/** Carte du monde cliquable, dessinée à partir de `public/data/countries.geojson`. */
export default function WorldMap({ onCountryClick, highlights = {} }: WorldMapProps) {
  const [mapData, setMapData] = useState<MapData>({ status: "loading" });
  const clickHandler = useRef(onCountryClick);

  useEffect(() => {
    clickHandler.current = onCountryClick;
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

  return (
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
          layer.on({
            click: (event) => clickHandler.current?.(code, { lat: event.latlng.lat, lng: event.latlng.lng }),
            mouseover: () => {
              if (clickHandler.current && !highlights[code]) layer.setStyle({ fillColor: COLORS.hover });
            },
            mouseout: () => layer.setStyle(styleFor(feature)),
          });
        }}
      />
    </MapContainer>
  );
}
