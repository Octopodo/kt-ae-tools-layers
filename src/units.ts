export type Point1D =
    | {
          x: number;
      }
    | [number]
    | number;

export type Point2D =
    | {
          x: number;
          y: number;
      }
    | [number, number];

export type Point3D =
    | {
          x: number;
          y: number;
          z: number;
      }
    | [number, number, number];

export type Point = Point1D | Point2D | Point3D;

export function toPoint(point: Point): Point {
    if (Array.isArray(point)) {
        return {
            x: point[0],
            y: point[1],
            z: point[2],
        };
    } else {
        return point;
    }
}

/**
 * Unit types available in the system
 */
export enum UnitType {
    pixel = "px",
    percent = "%",
    second = "s",
    frame = "f",
}

/**
 * Context for time conversions.
 * Can be a number (fps), an object with frameDuration (like CompItem),
 * or an object with containingComp (like AVLayer).
 */
export type TimeContext = number | { frameDuration: number } | { containingComp: { frameDuration: number } };

/**
 * Class representing a value with a specific unit
 */
export class Unit {
    value: number;
    type: UnitType;
    constructor(value: number, type: UnitType) {
        this.value = value;
        this.type = type;
    }

    /**
     * Converts the unit to pixels
     * @param totalSize Context total size for percentage conversion
     * @returns value in pixels
     */
    toPixels(totalSize?: number | Unit): number {
        if (this.type === UnitType.pixel) {
            return this.value;
        }

        const size = totalSize instanceof Unit ? totalSize.value : totalSize;

        if (this.type === UnitType.percent) {
            if (size === undefined) {
                throw new Error("GenericError: Context needed for % conversion");
            }
            return (this.value / 100) * size;
        }
        throw new Error(`GenericError: Cannot convert ${this.type} to px`);
    }

    /**
     * Converts the unit to percent
     * @param totalSize Context total size for pixel conversion
     * @returns value in percent
     */
    toPercent(totalSize?: number | Unit): number {
        if (this.type === UnitType.percent) {
            return this.value;
        }

        const size = totalSize instanceof Unit ? totalSize.value : totalSize;

        if (this.type === UnitType.pixel) {
            if (size === undefined) {
                throw new Error("GenericError: Context needed for px to % conversion");
            }
            return (this.value / size) * 100;
        }
        throw new Error(`GenericError: Cannot convert ${this.type} to %`);
    }

    /**
     * Converts the unit to seconds
     * @param context TimeContext (fps, CompItem, or Layer) or Unit
     * @returns value in seconds
     */
    toSeconds(context?: TimeContext | Unit): number {
        if (this.type === UnitType.second) {
            return this.value;
        } else if (this.type === UnitType.frame) {
            if (context === undefined) {
                throw new Error("GenericError: Context needed for frame conversion");
            }

            // Handle Unit (extract value)
            const resolvedContext = context instanceof Unit ? context.value : context;

            let fps: number;
            // Handle number (fps)
            if (typeof resolvedContext === "number") {
                fps = resolvedContext;
            }
            // Handle object with frameDuration (CompItem)
            else if (resolvedContext && typeof resolvedContext === "object" && "frameDuration" in resolvedContext) {
                return this.value * resolvedContext.frameDuration;
            }
            // Handle object with containingComp (Layer)
            else if (resolvedContext && typeof resolvedContext === "object" && "containingComp" in resolvedContext) {
                return this.value * resolvedContext.containingComp.frameDuration;
            } else {
                throw new Error("GenericError: Invalid context for frame conversion");
            }

            return this.value / fps;
        }
        throw new Error(`GenericError: Cannot convert ${this.type} to seconds`);
    }

    /**
     * Converts the unit to frames
     * @param context TimeContext (fps, CompItem, or Layer) or Unit
     * @returns value in frames
     */
    toFrames(context?: TimeContext | Unit): number {
        if (this.type === UnitType.frame) {
            return this.value;
        } else if (this.type === UnitType.second) {
            if (context === undefined) {
                throw new Error("GenericError: Context needed for second conversion");
            }

            // Handle Unit (extract value)
            const resolvedContext = context instanceof Unit ? context.value : context;

            let fps: number;
            // Handle number (fps)
            if (typeof resolvedContext === "number") {
                fps = resolvedContext;
            }
            // Handle object with frameDuration (CompItem)
            else if (resolvedContext && typeof resolvedContext === "object" && "frameDuration" in resolvedContext) {
                return this.value / resolvedContext.frameDuration;
            }
            // Handle object with containingComp (Layer)
            else if (resolvedContext && typeof resolvedContext === "object" && "containingComp" in resolvedContext) {
                return this.value / resolvedContext.containingComp.frameDuration;
            } else {
                throw new Error("GenericError: Invalid context for second conversion");
            }

            return this.value * fps;
        }
        throw new Error(`GenericError: Cannot convert ${this.type} to frames`);
    }

    toString(): string {
        return `${this.value}${this.type}`;
    }

    /**
     * Adds a value to this unit
     */
    add(val: number): Unit {
        return new Unit(this.value + val, this.type);
    }

    /**
     * Subtracts a value from this unit
     */
    sub(val: number): Unit {
        return new Unit(this.value - val, this.type);
    }

    /**
     * Multiplies this unit by a value
     */
    mul(val: number): Unit {
        return new Unit(this.value * val, this.type);
    }

    /**
     * Divides this unit by a value
     */
    div(val: number): Unit {
        if (val === 0) throw new Error("Division by zero");
        return new Unit(this.value / val, this.type);
    }
}

// Factory functions for easy creation
export const pixel = (val: number) => new Unit(val, UnitType.pixel);
export const percent = (val: number) => new Unit(val, UnitType.percent);
export const second = (val: number) => new Unit(val, UnitType.second);
export const frame = (val: number) => new Unit(val, UnitType.frame);

export const KT_Units = {
    pixel,
    percent,
    second,
    frame,
};
