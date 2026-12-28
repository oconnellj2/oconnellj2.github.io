"""Make the radar images of the Clutter Simulator page.

Every observation gets three layers that line up pixel for pixel: what the radar recorded, what the surface
alone should return, and the two combined. The simulator decides what the surface explains. The combined layer
is the recording, in gray, with only those echoes in orange. The simulator's own overlay makes the others blue.

Run it in the folder of https://github.com/oconnellj2/clutter-simulator, with the folder for the images:

    uv run python ../oconnellj2.github.io/scripts/clutter-images.py ../oconnellj2.github.io/src/assets/clutter
"""

import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from PIL import Image
from simc import cli, config, overlay, pipeline
from simc.archives import archive_of
from simc.terrain import TerrainFile

WIDTHS = 1200, 2400


@dataclass(frozen=True)
class Scene:
    name: str
    observation: str
    columns: tuple[float, float]  # part of the track to show, from 0 to 1
    above: int  # samples to show above the highest ground
    below: int  # and below the lowest
    height: int  # of an image that is 2400 pixels wide


SCENES = (
    Scene("mars", "s_01294501", (0.395, 0.865), 60, 300, 900),
    Scene("moon", "LRS_SWH_RV20_20080613175958", (0.8, 1.0), 50, 330, 900),
    Scene("earth", "IRARES1B_20180523-191456", (0.0, 1.0), 190, 480, 900),
)


def shrunk(image, height):
    """Average an image to the largest size that the page uses."""
    overlay.SIZE = WIDTHS[-1], height
    small = overlay._fit(image)
    return np.asarray(Image.fromarray(small.astype(np.float32)).resize((WIDTHS[-1], height)), np.float64)


def light(power, floor, ceiling):
    """Turn power into brightness from 0 to 1, between two percentiles of its decibels."""
    echo = overlay._decibels(power)
    low, high = np.percentile(echo[echo > -250], [floor, ceiling])
    return np.clip((echo - low) / (high - low), 0, 1)[..., None]


def describe(scene, result, settings, columns, rows, height):
    """Print the numbers that the page quotes."""
    ground = result.nadir[:, columns]
    ground = ground[:, np.isfinite(ground).all(axis=0)]
    # Along level ground, because slopes would make the track longer than the image shows.
    size = np.linalg.norm(ground, axis=0)
    distance = np.linalg.norm(np.diff(ground / size, axis=1), axis=0) * np.median(size)
    x, y, z = ground[:, :: ground.shape[1] // 10]
    grid, time = settings.grid, (rows.stop - rows.start) * settings.radar.sample_time
    print(f"{scene.name}: {scene.observation}")
    print(f"  shown: {distance.sum() / 1000:.0f} km along the track, {time * 1e6:.1f} us")
    print(f"  platform {np.median(height[columns]) / 1000:.1f} km above the ground")
    print(f"  latitudes {np.degrees(np.arctan2(z, np.hypot(x, y))).round(2).tolist()}")
    print(f"  longitudes {np.degrees(np.arctan2(y, x)).round(2).tolist()}")
    facets = 8 * grid.along_count * grid.across_count
    positions = len(result.track)  # columns that repeat a position are simulated once
    print(f"  {positions} positions of {facets} facets: {positions * facets / 1e6:.0f} million")


def layers(scene):
    """Simulate an observation and yield the name and colors of each layer."""
    archive = archive_of(scene.observation)
    settings = config.load(archive.instrument)
    track, ground = cli._inputs(scene.observation, settings)
    track, ground = pipeline.read_track(settings, track), TerrainFile.open(ground)
    result = pipeline.simulate(settings, track, ground)
    measured, simulated = archive.radar_image(scene.observation), result.combined

    nadir = result.samples(result.nadir)
    known = np.isfinite(nadir)
    height = np.linalg.norm(result.position.T - result.nadir, axis=0)
    radius = np.linalg.norm(result.nadir, axis=0)
    nadir, height, radius = (np.where(known, a, np.nanmedian(a)) for a in (nadir, height, radius))

    columns = slice(*(int(share * len(nadir)) for share in scene.columns))
    top = max(0, int(nadir[columns].min()) - scene.above)
    rows = slice(top, min(len(measured), len(simulated), int(nadir[columns].max()) + scene.below))
    rating = overlay.explained(simulated[rows], nadir - top, height, radius, settings.radar) * known
    rating = np.clip(shrunk(rating[:, columns], scene.height), 0, 1)[..., None]
    describe(scene, result, settings, columns, rows, height)

    recorded = light(shrunk(measured[rows, columns], scene.height), 32, 99.8)
    expected = light(shrunk(simulated[rows, columns], scene.height), 40, 99.9) ** 1.4
    orange = [1.25, 0.95, 0.55] * recorded ** [0.6, 1.2, 2.4]
    gray = recorded * [0.95, 0.97, 1.0]
    yield "recorded", gray
    yield "simulated", [1.25, 0.95, 0.55] * expected ** [0.75, 1.5, 3.0]
    yield "combined", rating * orange + (1 - rating) * gray


def main(folder):
    folder.mkdir(parents=True, exist_ok=True)
    for scene in SCENES:
        for layer, color in layers(scene):
            color = overlay.BACKGROUND + (1 - overlay.BACKGROUND) * np.clip(color, 0, 1)
            image = Image.fromarray((color * 255).astype(np.uint8))
            for width in WIDTHS:
                size = width, scene.height * width // WIDTHS[-1]
                path = folder / f"{scene.name}-{layer}-{width}.avif"
                image.resize(size, Image.Resampling.LANCZOS).save(path, quality=50)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
