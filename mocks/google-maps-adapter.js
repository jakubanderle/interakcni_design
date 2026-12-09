import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

class MapAdapter {
    constructor(element, options) {
        this.map = L.map(element).setView(options.center, options.zoom);
        L.tileLayer(
            'https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=cb1_5nas_1_18a2009e566743ce4f7b2a3e',
            {
                maxNativeZoom: 18,
                maxZoom: 20,
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, ' +
                    '&copy; <a href="https://carto.com/attribution/">CARTO</a>'
            }
        ).addTo(this.map);
        this.map.attributionControl.setPrefix(false);
    }
    panTo(p) { this.map.panTo(p, {animate: false}); }
    setCenter(p) { this.map.setView(p, this.map.getZoom()); }
    setZoom(z) { this.map.setZoom(z, {animate: false}); }
    getZoom() { return this.map.getZoom(); }
    fitBounds(b, padding = 0) { this.map.fitBounds(b.bounds, {padding: [padding, padding], maxZoom: 16, animate: false}); }
}
class Marker {
    constructor(o) {
        const i = o.icon || {};
        this.layer = L.circleMarker(o.position, {radius: i.scale || 8, color: i.strokeColor || '#fff', weight: i.strokeWeight || 2, fillColor: i.fillColor || '#a51f48', fillOpacity: i.fillOpacity ?? 1});
        this.setMap(o.map);
    }
    setMap(map) { if (this.owner === map) return; this.layer.remove(); this.owner = map; if (map) this.layer.addTo(map.map); }
    getMap() { return this.owner; }
    getPosition() { return this.layer.getLatLng(); }
    setPosition(p) { this.layer.setLatLng(p); }
    addListener(event, callback) { this.layer.on(event, callback); return {remove: () => this.layer.off(event, callback)}; }
}
class InfoWindow {
    setContent(content) { this.content = content; }
    open({map, anchor}) { this.popup = L.popup({offset: [0,-8]}).setLatLng(anchor.getPosition()).setContent(this.content).openOn(map.map); }
}
class LatLngBounds {
    constructor() { this.bounds = L.latLngBounds([]); }
    extend(p) { this.bounds.extend(p); return this; }
    getNorthEast() { return this.bounds.getNorthEast(); }
    getSouthWest() { return this.bounds.getSouthWest(); }
    getCenter() { return this.bounds.getCenter(); }
}
class OverlayView {
    setMap(owner) {
        if (this.owner) { this.owner.map.off('move zoom resize viewreset', this.redraw); this.onRemove?.(); }
        this.owner = owner;
        if (owner) { this.redraw = () => this.draw?.(); this.onAdd?.(); owner.map.on('move zoom resize viewreset', this.redraw); this.redraw(); }
    }
    getPanes() { return {overlayLayer: this.owner.map.getPane('overlayPane')}; }
    getProjection() { return {fromLatLngToDivPixel: p => this.owner.map.latLngToLayerPoint(p)}; }
}
window.google = window.google || {};
window.google.maps = {Map: MapAdapter, Marker, InfoWindow, LatLngBounds, OverlayView, SymbolPath: {CIRCLE: 0}, event: {trigger: (map, event) => {if (event === 'resize') map.map.invalidateSize({pan: false});}}};
