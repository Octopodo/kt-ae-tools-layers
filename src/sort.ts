import { KT_LayersFind, type LayerSearchOptions } from "./find";
import { KT_AeIs as is } from "kt-ae-is-checkers";

type LayerSortOptions =
    | (LayerSearchOptions & {
          descending?: boolean;
      })
    | (AVLayer | Layer)[];

class __KT_Layers_Sort {
    byName = (optionsOrLayers: LayerSortOptions): (AVLayer | Layer)[] => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer | Layer): string => {
                return layer.name;
            },
            true
        );
    };

    byDuration = (optionsOrLayers: LayerSortOptions): (AVLayer | Layer)[] => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer | Layer): number => {
                return layer.outPoint - layer.inPoint;
            },
            false
        );
    };

    bySize = (optionsOrLayers: LayerSortOptions): (AVLayer | Layer)[] => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer | Layer): number => {
                if (is.layer(layer)) {
                    const width = (layer as any).width || 0;
                    const height = (layer as any).height || 0;
                    return width * height;
                }
                return 0;
            },
            false
        );
    };

    byInPoint = (optionsOrLayers: LayerSortOptions): (AVLayer | Layer)[] => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer | Layer): number => {
                return layer.inPoint;
            },
            false
        );
    };

    byOutPoint = (optionsOrLayers: LayerSortOptions): (AVLayer | Layer)[] => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer | Layer): number => {
                return layer.outPoint;
            },
            false
        );
    };

    byStartTime = (optionsOrLayers: LayerSortOptions): (AVLayer | Layer)[] => {
        return this.__sortLayers(
            optionsOrLayers,
            (layer: AVLayer | Layer): number => {
                return layer.startTime;
            },
            false
        );
    };

    private __sortLayers = (
        options: LayerSortOptions,
        criteriaFn: (layer: AVLayer | Layer) => number | string,
        isString: boolean
    ): (AVLayer | Layer)[] => {
        let selectedLayers: (AVLayer | Layer)[] = [];
        let descending: boolean;

        if (Array.isArray(options)) {
            // Caso array: usa directamente, filtra layers válidos
            selectedLayers = options.filter((layer) => is.layer(layer));
            descending = false;
        } else {
            // Caso options: usa find con filtros
            selectedLayers = KT_LayersFind.layers(options);
            descending = options.descending ?? false;
        }

        if (selectedLayers.length === 0) return [];
        if (selectedLayers.length === 1) return selectedLayers;

        // Step 1: Create array of pairs [layer, criteria value]
        const pairs: Array<[AVLayer | Layer, number | string]> = [];
        for (let i = 0; i < selectedLayers.length; i++) {
            const layer = selectedLayers[i];
            pairs.push([layer, criteriaFn(layer)]);
        }

        // Step 2: Bubble sort
        for (let i = 0; i < pairs.length - 1; i++) {
            for (let j = 0; j < pairs.length - i - 1; j++) {
                let shouldSwap = false;
                if (isString) {
                    const strA = String(pairs[j][1]);
                    const strB = String(pairs[j + 1][1]);
                    const comparison = strA.localeCompare(strB);
                    shouldSwap = descending ? comparison < 0 : comparison > 0;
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

        $.writeln("SORTED LAYERS " + (descending ? "(DESCENDING)" : "(ASCENDING)"));
        for (let i = 0; i < pairs.length; i++) {
            const layer = pairs[i][0];
            const value = pairs[i][1];
            $.writeln(`${i + 1}: ${layer.name} => ${value}`);
        }

        // Step 3: Reorder layers in timeline
        for (let i = 0; i < pairs.length; i++) {
            // Siempre este loop
            const layer = pairs[i][0] as AVLayer; // pairs[0] siempre va al top
            layer.moveToEnd();
        }

        return pairs.map((pair) => pair[0]);
    };
}

const KT_LayersSort = new __KT_Layers_Sort();

export { KT_LayersSort };
