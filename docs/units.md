# Units Module

Powerful and flexible unit system for After Effects scripts, allowing seamless work with spatial (pixels, percent) and temporal (seconds, frames) units with automatic context handling.

## Index

- [Overview](#overview)
- [Key Features](#key-features)
- [Factory Functions](#factory-functions)
    - [pixel()](#-pixel)
    - [percent()](#-percent)
    - [second()](#-second)
    - [frame()](#-frame)
- [Conversion Methods](#conversion-methods)
    - [toPixels()](#-topixels)
    - [toPercent()](#-topercent)
    - [toSeconds()](#-toseconds)
    - [toFrames()](#-toframes)
- [Arithmetic Operations](#arithmetic-operations)
- [Type Definitions](#type-definitions)

---

## Overview

The `units` module provides a robust system to handle values that require units. It simplifies the math when dealing with After Effects compositions, automatically handling the conversion between frames and seconds based on the composition's frame rate.

---

## Key Features

- 📏 **Spatial Units** - Work with pixels and percentages.
- ⏱️ **Temporal Units** - Work with seconds and frames.
- 🔄 **Context Awareness** - Automatically extracts `frameDuration` from CompItems or Layers. Can also accept `Unit` objects as context.
- 🧮 **Arithmetic** - Support for basic math operations while maintaining the unit type.

---

## Factory Functions

Helper functions to create new Unit instances easily.

### 📏 pixel

Creates a unit representing spatial pixels.

**Arguments:**
| Parameter | Type | Description |
| --- | --- | --- |
| `value` | `number` | The pixel value |

**Example:**

```javascript
const size = pixel(100);
```

### 📉 percent

Creates a unit representing a percentage.

**Arguments:**
| Parameter | Type | Description |
| --- | --- | --- |
| `value` | `number` | The percentage value (0-100) |

**Example:**

```javascript
const half = percent(50);
```

### ⏱️ second

Creates a unit representing temporal seconds.

**Arguments:**
| Parameter | Type | Description |
| --- | --- | --- |
| `value` | `number` | The time in seconds |

**Example:**

```javascript
const duration = second(2);
```

### 🎞️ frame

Creates a unit representing temporal frames.

**Arguments:**
| Parameter | Type | Description |
| --- | --- | --- |
| `value` | `number` | The number of frames |

**Example:**

```javascript
const offset = frame(13);
```

---

## Conversion Methods

Methods to convert a Unit instance to a numerical value in a specific unit.

### 📏 toPixels

Converts the unit to a pixel value.

**Arguments:**
| Parameter | Type | Description |
| --- | --- | --- |
| `totalSize` | `number | Unit` | (Optional) Required if converting from percent. |

**Example:**

```javascript
// From pixels (returns same)
pixel(100).toPixels(); // 100

// From percent using number
percent(50).toPixels(1920); // 960

// From percent using Unit
percent(50).toPixels(pixel(1920)); // 960
```

---

### 📉 toPercent

Converts the unit to a percentage value.

**Arguments:**
| Parameter | Type | Description |
| --- | --- | --- |
| `totalSize` | `number | Unit` | (Optional) Required if converting from pixels. |

**Example:**

```javascript
// From percent (returns same)
percent(50).toPercent(); // 50

// From pixels
pixel(960).toPercent(pixel(1920)); // 50
```

---

### ⏱️ toSeconds

Converts the unit to a value in seconds.

**Arguments:**
| Parameter | Type | Description |
| --- | --- | --- |
| `context` | `TimeContext | Unit` | (Optional) Required if converting from frames. Can be `number` (fps), `CompItem`, `Layer`, or `Unit`. |

**Example:**

```javascript
// From seconds (returns same)
second(2).toSeconds(); // 2

// From frames using Unit as fps
frame(48).toSeconds(second(24)); // 2

// From frames using AE context
frame(13).toSeconds(app.project.activeItem);
```

---

### 🎞️ toFrames

Converts the unit to a value in frames.

**Arguments:**
| Parameter | Type | Description |
| --- | --- | --- |
| `context` | `TimeContext | Unit` | (Optional) Required if converting from seconds. Can be `number` (fps), `CompItem`, `Layer`, or `Unit`. |

**Example:**

```javascript
// From frames (returns same)
frame(13).toFrames(); // 13

// From seconds using number as fps
second(1).toFrames(24); // 24

// From seconds using a layer's composition context
second(2).toFrames(myLayer);
```

---

## Arithmetic Operations

Units support basic arithmetic while preserving their type.

| Method     | Description                                           |
| ---------- | ----------------------------------------------------- |
| `add(val)` | Adds the specified value to the unit's current value. |
| `sub(val)` | Subtracts the specified value.                        |
| `mul(val)` | Multiplies the unit value.                            |
| `div(val)` | Divides the unit value.                               |

**Example:**

```javascript
const margin = pixel(10);
const doubleMargin = margin.mul(2); // 20px
const finalPos = margin.add(100).toPixels(); // 110
```

---

## Type Definitions

### TimeContext

Union type representing valid context for time conversions.
`number | CompItem | Layer | Unit`

> [!NOTE]
> CompItem must have a `frameDuration` property.
> Layer must have a `containingComp` property with a `frameDuration`.
