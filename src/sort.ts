import { KT_LayersFind, type LayerSearchOptions } from "./find";
import { KT_AeIs as is } from "kt-ae-is-checkers";

type LayerSortOptions =
    | (LayerSearchOptions & {
          descending?: boolean;
      })
    | AVLayer[];

class __KT_Layers_Sort {
    byName = (optionsOrLayers: LayerSortOptions, descending: boolean = false): boolean => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer): string => {
                return layer.name;
            },
            true,
            descending
        );
    };

    byDuration = (optionsOrLayers: LayerSortOptions, descending: boolean = false): boolean => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer): number => {
                return layer.outPoint - layer.inPoint;
            },
            false,
            descending
        );
    };

    bySize = (optionsOrLayers: LayerSortOptions, descending: boolean = false): boolean => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer): number => {
                return (layer.width || 0) * (layer.height || 0);
            },
            false,
            descending
        );
    };

    byInPoint = (optionsOrLayers: LayerSortOptions, descending: boolean = false): boolean => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer): number => {
                return layer.inPoint;
            },
            false,
            descending
        );
    };

    byOutPoint = (optionsOrLayers: LayerSortOptions, descending: boolean = false): boolean => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer): number => {
                return layer.outPoint;
            },
            false,
            descending
        );
    };

    byStartTime = (optionsOrLayers: LayerSortOptions, descending: boolean = false): boolean => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer): number => {
                return layer.startTime;
            },
            false,
            descending
        );
    };

    private __resolveLayers = (
        optionsOrLayers: LayerSortOptions | AVLayer[]
    ): { layers: AVLayer[]; comp: CompItem | null } => {
        let layers: AVLayer[] = [];
        let comp: CompItem | null = null;

        if (optionsOrLayers instanceof Array) {
            // Direct array of layers passed
            layers = optionsOrLayers;

            // Find the comp from the first layer
            if (layers.length > 0) {
                const firstLayer = layers[0];
                for (let i = 0; i < app.project.numItems; i++) {
                    const item = app.project.items[i + 1];
                    if (is.comp(item)) {
                        const compItem = item as CompItem;
                        for (let l = 1; l <= compItem.numLayers; l++) {
                            if (compItem.layer(l) === firstLayer) {
                                comp = compItem;
                                break;
                            }
                        }
                        if (comp) break;
                    }
                }
            }
        } else {
            // Options passed - use find module
            const options = optionsOrLayers as LayerSortOptions;
            layers = KT_LayersFind.layers(options);

            // Resolve comp from options
            let comps: CompItem[] = [];
            if (options.comps) {
                if (options.comps instanceof Array) {
                    for (let i = 0; i < options.comps.length; i++) {
                        const c = options.comps[i];
                        if (is.comp(c)) {
                            comps.push(c);
                        }
                    }
                } else {
                    if (is.comp(options.comps)) {
                        comps = [options.comps];
                    }
                }
            }
            if (comps.length === 0) {
                const active = app.project.activeItem as CompItem;
                if (is.comp(active)) comps = [active];
            }
            if (comps.length > 0) {
                comp = comps[0];
            }
        }

        return { layers, comp };
    };

    private __sortLayers = (
        optionsOrLayers: LayerSortOptions | AVLayer[],
        criteriaFn: (layer: AVLayer) => number | string,
        isString: boolean,
        descending: boolean
    ): boolean => {
        const { layers, comp } = this.__resolveLayers(optionsOrLayers);

        if (layers.length === 0 || !comp || !is.comp(comp)) return false;

        // Step 1: Create array of pairs [layer, criteria value]
        const pairs: Array<[AVLayer, number | string]> = [];
        for (let i = 0; i < layers.length; i++) {
            const layer = layers[i];
            pairs.push([layer, criteriaFn(layer)]);
        }

        // Step 2: Bubble sort (ExtendScript compatible)
        for (let i = 0; i < pairs.length - 1; i++) {
            for (let j = 0; j < pairs.length - i - 1; j++) {
                let shouldSwap = false;

                if (isString) {
                    const strA = pairs[j][1] as string;
                    const strB = pairs[j + 1][1] as string;
                    shouldSwap = descending ? strA.localeCompare(strB) < 0 : strA.localeCompare(strB) > 0;
                } else {
                    const numA = pairs[j][1] as number;
                    const numB = pairs[j + 1][1] as number;
                    shouldSwap = descending ? numA < numB : numA > numB;
                }

                if (shouldSwap) {
                    const temp = pairs[j];
                    pairs[j] = pairs[j + 1];
                    pairs[j + 1] = temp;
                }
            }
        }

        // Step 3: Move layers in timeline based on sorted order
        for (let i = 0; i < pairs.length; i++) {
            const sortedLayer = pairs[i][0];
            const targetIndex = comp.numLayers - i;

            // Find current position
            let currentIndex = 0;
            for (let l = 1; l <= comp.numLayers; l++) {
                if (comp.layer(l) === sortedLayer) {
                    currentIndex = l;
                    break;
                }
            }

            // Move layer to target position if needed
            if (currentIndex !== targetIndex) {
                if (currentIndex < targetIndex) {
                    sortedLayer.moveAfter(comp.layer(targetIndex));
                } else {
                    sortedLayer.moveBefore(comp.layer(targetIndex));
                }
            }
        }

        return true;
    };
}

const KT_LayersSort = new __KT_Layers_Sort();

export { KT_LayersSort };
