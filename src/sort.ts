import { KT_LayersFind, type LayerSearchOptions } from "./find";
import { KT_AeIs as is } from "kt-ae-is-checkers";

type LayerSortOptions =
    | (LayerSearchOptions & {
          descending?: boolean;
      })
    | (AVLayer | Layer)[];

class __KT_Layers_Sort {
    byName = (optionsOrLayers: LayerSortOptions, descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            optionsOrLayers,
            (layer: AVLayer | Layer): string => {
                return layer.name;
            },
            true,
            descending
        );
    };

    byDuration = (optionsOrLayers: LayerSortOptions, descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            optionsOrLayers,
            (layer: AVLayer | Layer): number => {
                return layer.outPoint - layer.inPoint;
            },
            false,
            descending
        );
    };

    byBoundingBox = (optionsOrLayers: LayerSortOptions, descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            optionsOrLayers,
            (layer: AVLayer | Layer): number => {
                if (is.layer(layer)) {
                    const width = (layer as any).width || 0;
                    const height = (layer as any).height || 0;
                    return width * height;
                }
                return 0;
            },
            false,
            descending
        );
    };

    byInPoint = (optionsOrLayers: LayerSortOptions, descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            optionsOrLayers,
            (layer: AVLayer | Layer): number => {
                return layer.inPoint;
            },
            false,
            descending
        );
    };

    byOutPoint = (optionsOrLayers: LayerSortOptions, descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            optionsOrLayers,
            (layer: AVLayer | Layer): number => {
                return layer.outPoint;
            },
            false,
            descending
        );
    };

    byStartTime = (optionsOrLayers: LayerSortOptions, descending: boolean = false): (AVLayer | Layer)[] => {
        return this.__handleSortInput(
            optionsOrLayers,
            (layer: AVLayer | Layer): number => {
                return layer.startTime;
            },
            false,
            descending
        );
    };

    private __handleSortInput = (
        input: LayerSortOptions,
        criteriaFn: (layer: AVLayer | Layer) => number | string,
        isString: boolean,
        descendingParam?: boolean
    ): (AVLayer | Layer)[] => {
        let allLayers: (AVLayer | Layer)[] = [];
        let descending = descendingParam ?? false;

        if (Array.isArray(input)) {
            // Array directo: single group
            allLayers = input.filter((layer) => is.layer(layer));
            if (allLayers.length > 0) {
                const comp = allLayers[0].containingComp as CompItem;
                const sorted = this.sortLayersArray(allLayers, criteriaFn, isString, descending, comp.name);
                return sorted; // Retorna directo (flat)
            }
            return [];
        }

        // Options: selección + grouping
        const options = input as LayerSearchOptions;

        allLayers = KT_LayersFind.layers(options); // Flat de find
        descending = (options as any).descending ?? false;

        // Get target comps (preserve order)
        let targetComps: CompItem[] = [];
        if (options.comps) {
            targetComps = Array.isArray(options.comps) ? options.comps : [options.comps];
        } else {
            const active = app.project.activeItem as CompItem;
            if (is.comp(active)) targetComps = [active];
        }

        // Filtra solo layers de targetComps
        const validLayers = allLayers.filter((layer) => {
            const comp = layer.containingComp as CompItem;
            return targetComps.indexOf(comp) !== -1; // Usa indexOf en lugar de includes (ES5 compatible)
        });

        if (validLayers.length === 0) return [];

        // Group por comp: Usa array de objetos {comp, layers} para simular Map
        // Paralelo a compOrder para preservar orden
        const groups: Array<{ comp: CompItem; layers: (AVLayer | Layer)[] }> = [];
        targetComps.forEach((comp) => {
            groups.push({ comp: comp, layers: [] });
        });

        validLayers.forEach((layer) => {
            const comp = layer.containingComp as CompItem;
            const compIndex = targetComps.indexOf(comp);
            if (compIndex !== -1) {
                groups[compIndex].layers.push(layer);
            }
        });

        // Sort per-group
        const sortedFlat: (AVLayer | Layer)[] = [];
        groups.forEach((group) => {
            const { comp, layers: groupLayers } = group;
            if (groupLayers.length > 0) {
                const sortedGroup = this.sortLayersArray(groupLayers, criteriaFn, isString, descending, comp.name);
                sortedFlat.push(...sortedGroup);
            }
        });

        return sortedFlat;
    };

    private sortLayersArray = (
        layers: (AVLayer | Layer)[],
        criteriaFn: (layer: AVLayer | Layer) => number | string,
        isString: boolean,
        descending: boolean,
        compName?: string
    ): (AVLayer | Layer)[] => {
        if (layers.length === 0) return [];
        if (layers.length === 1) return layers;

        // Crear array de pares [layer, index original] para mantener estabilidad
        const indexed: Array<[AVLayer | Layer, number]> = [];
        for (let i = 0; i < layers.length; i++) {
            indexed.push([layers[i], i]);
        }

        // Sort estable: compara criterio, luego index original si son iguales
        const sortedIndexed = indexed.sort((a, b) => {
            const valA = criteriaFn(a[0]);
            const valB = criteriaFn(b[0]);

            let comparison: number;
            if (isString) {
                comparison = String(valA).localeCompare(String(valB));
            } else {
                const numA = valA as number;
                const numB = valB as number;
                comparison = numA - numB;
            }

            // Si valores son iguales, mantén orden original (por index)
            if (comparison === 0) {
                comparison = a[1] - b[1];
            }

            return descending ? -comparison : comparison;
        });

        // Extrae solo las capas (sin índices)
        const sortedLayers: (AVLayer | Layer)[] = [];
        for (let i = 0; i < sortedIndexed.length; i++) {
            sortedLayers.push(sortedIndexed[i][0]);
        }

        // Encuentra el índice más bajo del subset de capas en el timeline
        const comp = (layers[0] as AVLayer).containingComp as CompItem;
        let minIndex = comp.numLayers + 1;

        for (let i = 0; i < layers.length; i++) {
            const layer = layers[i] as AVLayer;
            for (let l = 1; l <= comp.numLayers; l++) {
                if (comp.layer(l) === layer) {
                    if (l < minIndex) {
                        minIndex = l;
                    }
                    break;
                }
            }
        }

        // Reorder en timeline: posiciona desde minIndex manteniendo posición relativa
        for (let i = 0; i < sortedLayers.length; i++) {
            const layer = sortedLayers[i] as AVLayer;

            if (i === 0) {
                // Primera capa: moveBefore en minIndex
                const pivotLayer = comp.layer(minIndex);
                if (pivotLayer !== layer) {
                    layer.moveBefore(pivotLayer);
                }
            } else {
                // Resto: moveAfter de la capa anterior ordenada
                (layer as AVLayer).moveAfter(sortedLayers[i - 1] as AVLayer);
            }
        }

        return sortedLayers;
    };
}

const KT_LayersSort = new __KT_Layers_Sort();

export { KT_LayersSort };
