export function layerCollectionToArray(collection: LayerCollection): AVLayer[] {
    const layers: AVLayer[] = [];
    for (let i = 1; i <= collection.length; i++) {
        const layer = collection[i];
        if (layer instanceof AVLayer) {
            layers.push(layer);
        }
    }
    return layers;
}

export function layersToArray(
    layersOrComp: AVLayer | AVLayer[] | CompItem | CompItem[] | LayerCollection,
    noDuplicates: boolean = true
): AVLayer[] {
    let layers: AVLayer[] = [];

    if (layersOrComp instanceof AVLayer) {
        layers.push(layersOrComp);
    } else if (layersOrComp instanceof LayerCollection) {
        layers = layerCollectionToArray(layersOrComp);
    } else if (layersOrComp instanceof Array) {
        for (let i = 0; i < layersOrComp.length; i++) {
            const item = layersOrComp[i];
            if (item instanceof AVLayer) {
                layers.push(item);
            } else if (item instanceof CompItem) {
                layers.push(...layerCollectionToArray(item.layers));
            }
        }
    } else if (layersOrComp instanceof CompItem) {
        layers = layerCollectionToArray(layersOrComp.layers);
    }
    return layers;
}
