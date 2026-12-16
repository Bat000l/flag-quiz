import { useEffect, useState } from "react";
import { GeoJSON, MapContainer, useMap, ZoomControl } from "react-leaflet";
import type { Feature, FeatureCollection } from "geojson";
import { svg, type LatLngBoundsExpression, type PathOptions } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Coordinates, Country, CountryCode } from "../types";

type CountryProps = Pick<Country, "code" | "name">;

export type CountryHighlight = "correct" | "wrong";

export type Highlights = Partial<Record<CountryCode, CountryHighlight>>;

interface WorldMapProps {
  onCountryClick?: (code: CountryCode, clicked: Coordinates) => void;
  highlights?: Highlights;
}

const COLORS = {
  land: "#fdfaf3",
  border: "#8a9bb0",
  hover: "#fcd34d",
  correct: "#4ade80",
  wrong: "#f87171",
};

const WORLD: LatLngBoundsExpression = [
  [-58, -180],
  [84, 180],
];

const renderer = svg({ padding: 1 });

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

export default function WorldMap({ onCountryClick, highlights = {} }: WorldMapProps) {
  const [data, setData] = useState<FeatureCollection | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/data/countries.geojson")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p className="map-status">Impossible de charger la carte.</p>;
  if (!data) return <p className="map-status">Chargement de la carte…</p>;

  const styleFor = (feature?: Feature): PathOptions => {
    const code = (feature?.properties as CountryProps).code;
    const highlight = highlights[code];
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
        data={data}
        filter={(feature) => (feature.properties as CountryProps).code !== "AQ"}
        style={styleFor}
        onEachFeature={(feature, layer) => {
          const { code } = feature.properties as CountryProps;
          layer.on({
            click: (e) => onCountryClick?.(code, { lat: e.latlng.lat, lng: e.latlng.lng }),
            mouseover: () => {
              if (!highlights[code]) (layer as L.Path).setStyle({ fillColor: COLORS.hover });
            },
            mouseout: () => (layer as L.Path).setStyle(styleFor(feature)),
          });
        }}
      />
    </MapContainer>
  );
}
