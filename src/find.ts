// KT_LayersFind.ts
import { KT_FilterChainFactory } from "kt-core";
import { KT_AeIs as is } from "kt-ae-is-checkers";
import { layersToArray } from "./layersToArray";
export type LayerSearchOptions = {
    name?: string | string[] | RegExp | RegExp[];
    comps?: CompItem | CompItem[];
    layers?: AVLayer | AVLayer[];
    startsWith?: string | string[] | RegExp | RegExp[];
    endsWith?: string | string[] | RegExp | RegExp[];
    contains?: string | string[] | RegExp | RegExp[];
    visible?: boolean;
    type?: string | string[];
    selected?: boolean;
    locked?: boolean;
    shy?: boolean;
    solo?: boolean;
    guide?: boolean;
    adjustment?: boolean;
    effects?: boolean;
    check?: (layer: AVLayer) => boolean;
};

type LayerFindOptions = LayerSearchOptions | string | string[] | RegExp | RegExp[];

class __KT_LayersFind {
    private searchFilter = new KT_FilterChainFactory({
        name: null, // Auto → exact
        startsWith: null, // Auto → startsWith
        endsWith: null, // Auto → endsWith
        contains: null, // Auto → contains

        selected: (layer, expected) => layer.selected === expected[0],
        locked: (layer, expected) => layer.locked === expected[0],
        shy: (layer, expected) => layer.shy === expected[0],
        solo: (layer, expected) => layer.solo === expected[0],
        visible: (layer, expected) => layer.enabled === expected[0],
        guide: (layer, expected) => (layer as any).guideLayer === expected[0],
        adjustment: (layer, expected) => (layer as any).adjustmentLayer === expected[0],
        effects: (layer, expected) => (layer as any).hasEffects === expected[0],
        check: (layer, expected) => (expected[0] as unknown as (layer: AVLayer) => boolean)(layer),
    });

    layers = (options: LayerFindOptions): AVLayer[] => {
        const sanitized = this.searchFilter.sanitize(options);

        // Normalize options to LayerSearchOptions for layer collection
        let findOptions = options as LayerSearchOptions;
        if (typeof options === "string" || options instanceof RegExp || options instanceof Array) {
            findOptions = { name: options };
        }

        // Collect candidate layers from options
        let candidateLayers = this.__getLayersFromOptions(findOptions);

        // Filter the candidate layers
        const results: AVLayer[] = [];
        for (let i = 0; i < candidateLayers.length; i++) {
            const layer = candidateLayers[i];
            if (!is.layer(layer)) continue;

            if (this.searchFilter.filter(layer, sanitized)) {
                results.push(layer);
            }
        }

        return results;
    };

    private __getLayersFromOptions = (options: LayerSearchOptions): AVLayer[] => {
        let layers: AVLayer[] = [];
        if (options.layers) {
            layers.push(...layersToArray(options.layers));
        }
        if (options.comps) {
            layers.push(...layersToArray(options.comps));
        }

        if (layers.length === 0) {
            const active = app.project.activeItem as CompItem;
            if (is.comp(active)) {
                layers.push(...layersToArray(active));
            }
        }
        for (let i = 0; i < layers.length; i++) {
            const t = [];
            const layer = layers[i];
            if (layers.indexOf(layer) !== i) {
                layers.splice(i, 1);
                i--;
            }
        }
        return layers;
    };
}
export const KT_LayersFind = new __KT_LayersFind();
