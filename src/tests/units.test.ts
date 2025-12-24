import { describe, it, expect } from "kt-testing-suite-core";
import { Unit, UnitType, pixel, percent, second, frame } from "../units";

describe("Unit System Tests", () => {
    describe("Factory Functions", () => {
        it("should create pixel units", () => {
            const u = pixel(100);
            expect(u.value).toBe(100);
            expect(u.type).toBe(UnitType.pixel);
            expect(u.toString()).toBe("100px");
        });

        it("should create percent units", () => {
            const u = percent(50);
            expect(u.value).toBe(50);
            expect(u.type).toBe(UnitType.percent);
            expect(u.toString()).toBe("50%");
        });

        it("should create second units", () => {
            const u = second(2);
            expect(u.value).toBe(2);
            expect(u.type).toBe(UnitType.second);
            expect(u.toString()).toBe("2s");
        });

        it("should create frame units", () => {
            const u = frame(24);
            expect(u.value).toBe(24);
            expect(u.type).toBe(UnitType.frame);
            expect(u.toString()).toBe("24f");
        });
    });

    describe("Conversions", () => {
        describe("Pixel Conversions", () => {
            it("toPixels should return same value for pixels", () => {
                const u = pixel(100);
                expect(u.toPixels()).toBe(100);
            });

            it("toPixels should convert percent with number context", () => {
                const u = percent(50);
                expect(u.toPixels(1920)).toBe(960);
            });

            it("toPixels should convert percent with Unit context", () => {
                const u = percent(50);
                expect(u.toPixels(pixel(1920))).toBe(960);
            });

            it("toPixels should throw error for percent without context", () => {
                const u = percent(50);
                expect(() => u.toPixels()).toThrow();
            });

            it("toPercent should return same value for percent", () => {
                const u = percent(50);
                expect(u.toPercent()).toBe(50);
            });

            it("toPercent should convert pixels with number context", () => {
                const u = pixel(960);
                expect(u.toPercent(1920)).toBe(50);
            });

            it("toPercent should convert pixels with Unit context", () => {
                const u = pixel(960);
                expect(u.toPercent(pixel(1920))).toBe(50);
            });

            it("toPercent should throw error for pixels without context", () => {
                const u = pixel(960);
                expect(() => u.toPercent()).toThrow();
            });
        });

        describe("Time Conversions", () => {
            it("toSeconds should return same value for seconds", () => {
                const u = second(2);
                expect(u.toSeconds()).toBe(2);
            });

            it("toSeconds should convert frames with fps number context", () => {
                const u = frame(48);
                expect(u.toSeconds(24)).toBe(2);
            });

            it("toSeconds should convert frames with fps Unit context", () => {
                const u = frame(48);
                expect(u.toSeconds(second(24))).toBe(2); // Using second as fps context
            });

            it("toSeconds should convert frames with CompItem context", () => {
                const u = frame(25);
                // Mock CompItem with 25fps (0.04 duration)
                const mockComp = { frameDuration: 0.04 };
                const diff = Math.abs(u.toSeconds(mockComp) - 1.0);
                expect(diff < 0.0001).toBe(true);
            });

            it("toSeconds should convert frames with Layer context", () => {
                const u = frame(50);
                // Mock Layer in a 25fps comp
                const mockLayer = { containingComp: { frameDuration: 0.04 } };
                const diff = Math.abs(u.toSeconds(mockLayer) - 2.0);
                expect(diff < 0.0001).toBe(true);
            });

            it("toSeconds should throw error for frames without context", () => {
                const u = frame(48);
                expect(() => u.toSeconds()).toThrow();
            });

            it("toFrames should return same value for frames", () => {
                const u = frame(48);
                expect(u.toFrames()).toBe(48);
            });

            it("toFrames should convert seconds with fps number context", () => {
                const u = second(2);
                expect(u.toFrames(24)).toBe(48);
            });

            it("toFrames should convert seconds with fps Unit context", () => {
                const u = second(2);
                expect(u.toFrames(second(24))).toBe(48);
            });

            it("toFrames should convert seconds with CompItem context", () => {
                const u = second(1);
                // Mock CompItem with 25fps (0.04 duration)
                const mockComp = { frameDuration: 0.04 };
                const diff = Math.abs(u.toFrames(mockComp) - 25);
                expect(diff < 0.0001).toBe(true);
            });

            it("toFrames should convert seconds with Layer context", () => {
                const u = second(2);
                // Mock Layer in a 25fps comp
                const mockLayer = { containingComp: { frameDuration: 0.04 } };
                const diff = Math.abs(u.toFrames(mockLayer) - 50);
                expect(diff < 0.0001).toBe(true);
            });

            it("toFrames should throw error for seconds without context", () => {
                const u = second(2);
                expect(() => u.toFrames()).toThrow();
            });
        });

        describe("Invalid Conversions", () => {
            it("should throw error when converting temporal to spatial", () => {
                const u = second(1);
                expect(() => u.toPixels()).toThrow();
            });

            it("should throw error when converting spatial to temporal", () => {
                const u = pixel(100);
                expect(() => u.toSeconds()).toThrow();
            });
        });
    });

    describe("Arithmetic Operations", () => {
        it("should add values", () => {
            const u = pixel(100);
            const res = u.add(50);
            expect(res.value).toBe(150);
            expect(res.type).toBe(UnitType.pixel);
        });

        it("should subtract values", () => {
            const u = pixel(100);
            const res = u.sub(50);
            expect(res.value).toBe(50);
            expect(res.type).toBe(UnitType.pixel);
        });

        it("should multiply values", () => {
            const u = pixel(100);
            const res = u.mul(2);
            expect(res.value).toBe(200);
            expect(res.type).toBe(UnitType.pixel);
        });

        it("should divide values", () => {
            const u = pixel(100);
            const res = u.div(2);
            expect(res.value).toBe(50);
            expect(res.type).toBe(UnitType.pixel);
        });

        it("should throw error on division by zero", () => {
            const u = pixel(100);
            expect(() => u.div(0)).toThrow();
        });
    });
});
