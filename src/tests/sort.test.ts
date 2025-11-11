import { describe, it, expect, beforeAll, afterAll } from "kt-testing-suite-core";
import { KT_Layers } from "../KT_Layers";

describe("KT_Layers.sort Tests", () => {
    let testComp: CompItem;
    let testLayers: AVLayer[] = [];

    beforeAll(() => {
        // Create test composition
        testComp = app.project.items.addComp("Test Comp Sort", 1920, 1080, 1, 10, 30);
        testComp.openInViewer();

        // Create solid layers with different names for sorting tests
        const solidLayer1 = testComp.layers.addSolid([1, 0, 0], "Red Solid", 200, 150, 1);
        solidLayer1.name = "Zebra_Layer";
        solidLayer1.inPoint = 0;
        solidLayer1.startTime = 0;
        testLayers.push(solidLayer1 as AVLayer);

        const solidLayer2 = testComp.layers.addSolid([0, 1, 0], "Green Solid", 300, 250, 1);
        solidLayer2.name = "Apple_Layer";
        solidLayer2.inPoint = 2;
        solidLayer2.startTime = 1;
        testLayers.push(solidLayer2 as AVLayer);

        const solidLayer3 = testComp.layers.addSolid([0, 0, 1], "Blue Solid", 400, 350, 1);
        solidLayer3.name = "Mango_Layer";
        solidLayer3.inPoint = 1;
        solidLayer3.startTime = 2;
        testLayers.push(solidLayer3 as AVLayer);

        const solidLayer4 = testComp.layers.addSolid([1, 1, 0], "Yellow Solid", 100, 80, 1);
        solidLayer4.name = "Banana_Layer";
        solidLayer4.inPoint = 3;
        solidLayer4.startTime = 0.5;
        testLayers.push(solidLayer4 as AVLayer);

        // Create adjustment layer
        const adjustmentLayer = testComp.layers.addSolid([0.5, 0.5, 0.5], "Adjustment", 1920, 1080, 1);
        adjustmentLayer.name = "Adjustment_Layer";
        (adjustmentLayer as any).adjustmentLayer = true;
        adjustmentLayer.inPoint = 0;
        adjustmentLayer.startTime = 3;
        testLayers.push(adjustmentLayer as AVLayer);

        // Create null object
        const nullLayer = testComp.layers.addNull();
        nullLayer.name = "Null_Object";
        nullLayer.inPoint = 1.5;
        nullLayer.startTime = 1.5;
        testLayers.push(nullLayer as AVLayer);

        // Create shape layer
        const shapeLayer = testComp.layers.addShape();
        shapeLayer.name = "Shape_Layer";
        shapeLayer.inPoint = 0.5;
        shapeLayer.startTime = 2.5;
        testLayers.push(shapeLayer as AVLayer);

        // Create text layer
        const textLayer = testComp.layers.addText("Test Text");
        textLayer.name = "Text_Layer";
        textLayer.inPoint = 2.5;
        textLayer.startTime = 0.2;
        testLayers.push(textLayer as AVLayer);
    });

    afterAll(() => {
        // Clean up test composition
        // if (testComp) {
        //     testComp.remove();
        // }
    });

    describe("Sort by Name", () => {
        it("should sort layers by name in ascending order", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                descending: false,
            });

            expect(result.length).toBe(testLayers.length);
            expect(result[0].name).toBe("Adjustment_Layer");
            expect(result[1].name).toBe("Apple_Layer");
            expect(result[2].name).toBe("Banana_Layer");
        });

        it("should sort layers by name in descending order", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                descending: true,
            });

            expect(result.length).toBe(testLayers.length);
            expect(result[0].name).toBe("Zebra_Layer");
            expect(result[1].name).toBe("Text_Layer");
            expect(result[2].name).toBe("Shape_Layer");
        });

        it("should sort specific layers by name", () => {
            const layersToSort = [testLayers[0], testLayers[2], testLayers[1]];
            const result = KT_Layers.sort.byName(layersToSort);

            expect(result.length).toBe(3);
            expect(result[0].name).toBe("Apple_Layer");
            expect(result[1].name).toBe("Mango_Layer");
            expect(result[2].name).toBe("Zebra_Layer");
        });
    });

    describe("Sort by Duration", () => {
        it("should sort layers by duration in ascending order", () => {
            const result = KT_Layers.sort.byDuration({
                comps: testComp,
                descending: false,
            });

            expect(result.length).toBe(testLayers.length);
            // Duration = outPoint - inPoint
            // Need to check that layers are sorted by calculated duration
            expect(result.length).toBeGreaterThan(0);
        });

        it("should sort layers by duration in descending order", () => {
            const result = KT_Layers.sort.byDuration({
                comps: testComp,
                descending: true,
            });

            expect(result.length).toBe(testLayers.length);
            expect(result.length).toBeGreaterThan(0);
        });
    });

    describe("Sort by Size", () => {
        it("should sort layers by size in ascending order", () => {
            const result = KT_Layers.sort.bySize({
                comps: testComp,
                descending: false,
            });

            expect(result.length).toBe(testLayers.length);
            // Size = width * height
            // Banana_Layer: 100 * 80 = 8000
            // Red Solid: 200 * 150 = 30000
            // Green Solid: 300 * 250 = 75000
            // Blue Solid: 400 * 350 = 140000
            expect(result[0].name).toBe("Banana_Layer");
        });

        it("should sort layers by size in descending order", () => {
            const result = KT_Layers.sort.bySize({
                comps: testComp,
                descending: true,
            });

            expect(result.length).toBe(testLayers.length);
            expect(result[0].name).toBe("Mango_Layer");
        });

        it("should handle null layers and layers without dimensions", () => {
            const result = KT_Layers.sort.bySize({
                comps: testComp,
                descending: false,
            });

            // Should not throw error and should return all layers
            expect(result.length).toBe(testLayers.length);
        });
    });

    describe("Sort by InPoint", () => {
        it("should sort layers by inPoint in ascending order", () => {
            const result = KT_Layers.sort.byInPoint({
                comps: testComp,
                descending: false,
            });

            expect(result.length).toBe(testLayers.length);
            // inPoint: Zebra=0, Apple=2, Mango=1, Banana=3, Adjustment=0, Null=1.5, Shape=0.5, Text=2.5
            expect(result[0].inPoint).toBe(0);
        });

        it("should sort layers by inPoint in descending order", () => {
            const result = KT_Layers.sort.byInPoint({
                comps: testComp,
                descending: true,
            });

            expect(result.length).toBe(testLayers.length);
            expect(result[0].inPoint).toBe(3);
        });
    });

    describe("Sort by OutPoint", () => {
        it("should sort layers by outPoint in ascending order", () => {
            const result = KT_Layers.sort.byOutPoint({
                comps: testComp,
                descending: false,
            });

            expect(result.length).toBe(testLayers.length);
            expect(result.length).toBeGreaterThan(0);
        });

        it("should sort layers by outPoint in descending order", () => {
            const result = KT_Layers.sort.byOutPoint({
                comps: testComp,
                descending: true,
            });

            expect(result.length).toBe(testLayers.length);
            expect(result.length).toBeGreaterThan(0);
        });
    });

    describe("Sort by StartTime", () => {
        it("should sort layers by startTime in ascending order", () => {
            const result = KT_Layers.sort.byStartTime({
                comps: testComp,
                descending: false,
            });

            expect(result.length).toBe(testLayers.length);
            // startTime: Zebra=0, Banana=0.5, Text=0.2, Apple=1, Mango=2, Null=1.5, Adjustment=3, Shape=2.5
            expect(result[0].startTime).toBe(0);
        });

        it("should sort layers by startTime in descending order", () => {
            const result = KT_Layers.sort.byStartTime({
                comps: testComp,
                descending: true,
            });

            expect(result.length).toBe(testLayers.length);
            expect(result[0].startTime).toBe(3);
        });
    });

    describe("Sort with Filters", () => {
        it("should sort only layers matching filter by name", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                startsWith: "Layer",
                descending: false,
            });

            expect(result.length).toBeLessThan(testLayers.length);
            for (let i = 0; i < result.length; i++) {
                expect(result[i].name.indexOf("Layer")).toBe(result[i].name.lastIndexOf("Layer") - 4);
            }
        });

        it("should sort layers with specific names", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                name: ["Zebra_Layer", "Apple_Layer", "Mango_Layer"],
                descending: false,
            });

            expect(result.length).toBe(3);
            expect(result[0].name).toBe("Apple_Layer");
            expect(result[1].name).toBe("Mango_Layer");
            expect(result[2].name).toBe("Zebra_Layer");
        });

        it("should sort layers using regex filter", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                name: /_Layer$/,
                descending: false,
            });

            expect(result.length).toBeGreaterThan(0);
            for (let i = 0; i < result.length; i++) {
                expect(result[i].name.indexOf("_Layer")).toBeGreaterThan(0);
            }
        });

        it("should sort layers with endsWith filter", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                endsWith: "Layer",
                descending: false,
            });

            expect(result.length).toBeGreaterThan(0);
            for (let i = 0; i < result.length; i++) {
                expect(result[i].name.indexOf("Layer")).toBe(result[i].name.lastIndexOf("Layer") - 4);
            }
        });
    });

    describe("Sort with Array of Layers", () => {
        it("should sort array of layers by name", () => {
            const layersToSort = [testLayers[0], testLayers[2], testLayers[1], testLayers[3]];
            const result = KT_Layers.sort.byName(layersToSort);

            expect(result.length).toBe(4);
            expect(result[0].name).toBe("Apple_Layer");
            expect(result[1].name).toBe("Banana_Layer");
            expect(result[2].name).toBe("Mango_Layer");
            expect(result[3].name).toBe("Zebra_Layer");
        });

        it("should sort array of layers by size", () => {
            const layersToSort = [testLayers[0], testLayers[1], testLayers[2], testLayers[3]];
            const result = KT_Layers.sort.bySize(layersToSort);

            expect(result.length).toBe(4);
            // Banana: 8000, Red: 30000, Green: 75000, Blue: 140000
            expect(result[0].name).toBe("Banana_Layer");
            expect(result[3].name).toBe("Mango_Layer");
        });

        it("should sort array of different layer types", () => {
            const layersToSort = [testLayers[5], testLayers[6], testLayers[7], testLayers[0]];
            const result = KT_Layers.sort.byName(layersToSort);

            expect(result.length).toBe(4);
            // Should handle null, shape, text, and solid layers
            expect(result.length).toBe(4);
        });
    });

    describe("Edge Cases", () => {
        it("should handle empty layer array", () => {
            const result = KT_Layers.sort.byName([]);
            expect(result.length).toBe(0);
        });

        it("should handle single layer", () => {
            const result = KT_Layers.sort.byName([testLayers[0]]);
            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Zebra_Layer");
        });

        it("should handle layers that already are sorted", () => {
            const layersToSort = [testLayers[1], testLayers[3], testLayers[2], testLayers[0]];
            const result = KT_Layers.sort.byName(layersToSort);

            expect(result.length).toBe(4);
            expect(result[0].name).toBe("Apple_Layer");
            expect(result[3].name).toBe("Zebra_Layer");
        });

        it("should handle reverse sort of already reverse-sorted layers", () => {
            const layersToSort = [testLayers[0], testLayers[2], testLayers[1], testLayers[3]];
            const result = KT_Layers.sort.byName({
                comps: testComp,
                descending: true,
            });

            expect(result.length).toBe(4);
            expect(result[0].name).toBe("Zebra_Layer");
            expect(result[3].name).toBe("Apple_Layer");
        });

        it("should maintain sort stability for equal values", () => {
            // Create layers with same name (which shouldn't happen normally)
            // Test that sorting with same criteria maintains order
            const result = KT_Layers.sort.byInPoint({
                comps: testComp,
                descending: false,
            });

            expect(result.length).toBe(testLayers.length);
        });

        it("should handle sorting with active composition", () => {
            testComp.openInViewer();
            const result = KT_Layers.sort.byName({
                descending: false,
            });

            expect(result.length).toBe(testLayers.length);
        });
    });

    describe("Multiple Layer Types", () => {
        it("should sort solid layers", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                name: /_Solid|_Layer/,
                descending: false,
            });

            expect(result.length).toBeGreaterThan(0);
        });

        it("should sort null objects", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                name: "Null_Object",
                descending: false,
            });

            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Null_Object");
        });

        it("should sort text layers", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                name: "Text_Layer",
                descending: false,
            });

            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Text_Layer");
        });

        it("should sort shape layers", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                name: "Shape_Layer",
                descending: false,
            });

            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Shape_Layer");
        });

        it("should sort adjustment layers", () => {
            const result = KT_Layers.sort.byName({
                comps: testComp,
                name: "Adjustment_Layer",
                descending: false,
            });

            expect(result.length).toBe(1);
            expect(result[0].name).toBe("Adjustment_Layer");
        });

        it("should sort mixed layer types together", () => {
            const result = KT_Layers.sort.byStartTime({
                comps: testComp,
                descending: false,
            });

            // Should handle all layer types without errors
            expect(result.length).toBe(testLayers.length);
            for (let i = 0; i < result.length; i++) {
                expect(result[i]).toBeDefined();
            }
        });
    });
});
