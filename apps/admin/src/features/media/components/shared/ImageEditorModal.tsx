"use client";

import { useCallback, useEffect, useState } from "react";
import Cropper from "react-easy-crop";

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

type AspectRatioOption = "original" | "square" | "landscape" | "wide";
type ExportFormat = "image/jpeg" | "image/png" | "image/webp";

interface ImageEditorModalProps {
  imageUrl: string;
  originalFilename: string;
  isSaving: boolean;
  onClose: () => void;
  onSave: (file: File) => Promise<void>;
}

function rotateSize(width: number, height: number, rotation: number) {
  const radians = (rotation * Math.PI) / 180;
  return {
    width:
      Math.abs(Math.cos(radians) * width) +
      Math.abs(Math.sin(radians) * height),
    height:
      Math.abs(Math.sin(radians) * width) +
      Math.abs(Math.cos(radians) * height),
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(
        new Error(
          "Could not load the image. Check the image URL and CORS settings.",
        ),
      );
    image.src = src;
  });
}

async function createEditedImage(
  imageUrl: string,
  crop: CropArea,
  rotation: number,
  flipHorizontal: boolean,
  flipVertical: boolean,
  outputWidth: number,
  outputHeight: number,
  format: ExportFormat,
  quality: number,
): Promise<Blob> {
  const image = await loadImage(imageUrl);
  const rotatedSize = rotateSize(
    image.naturalWidth,
    image.naturalHeight,
    rotation,
  );

  const rotatedCanvas = document.createElement("canvas");
  rotatedCanvas.width = Math.ceil(rotatedSize.width);
  rotatedCanvas.height = Math.ceil(rotatedSize.height);

  const context = rotatedCanvas.getContext("2d");

  if (!context) {
    throw new Error("Your browser could not create the image canvas.");
  }

  context.translate(rotatedCanvas.width / 2, rotatedCanvas.height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.scale(flipHorizontal ? -1 : 1, flipVertical ? -1 : 1);
  context.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);

  const sourceX = flipHorizontal
    ? rotatedCanvas.width - crop.x - crop.width
    : crop.x;
  const sourceY = flipVertical
    ? rotatedCanvas.height - crop.y - crop.height
    : crop.y;

  const outputCanvas = document.createElement("canvas");
  outputCanvas.width = outputWidth;
  outputCanvas.height = outputHeight;

  const outputContext = outputCanvas.getContext("2d");

  if (!outputContext) {
    throw new Error("Could not create the output image.");
  }

  outputContext.drawImage(
    rotatedCanvas,
    Math.max(0, sourceX),
    Math.max(0, sourceY),
    Math.min(crop.width, rotatedCanvas.width),
    Math.min(crop.height, rotatedCanvas.height),
    0,
    0,
    outputWidth,
    outputHeight,
  );

  return new Promise((resolve, reject) => {
    outputCanvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Could not export the edited image."));
          return;
        }
        resolve(blob);
      },
      format,
      format === "image/png" ? undefined : quality,
    );
  });
}

export default function ImageEditorModal({
  imageUrl,
  originalFilename,
  isSaving,
  onClose,
  onSave,
}: ImageEditorModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipHorizontal, setFlipHorizontal] = useState(false);
  const [flipVertical, setFlipVertical] = useState(false);
  const [cropArea, setCropArea] = useState<CropArea | null>(null);
  const [aspectOption, setAspectOption] =
    useState<AspectRatioOption>("original");
  const [outputWidth, setOutputWidth] = useState(1200);
  const [outputHeight, setOutputHeight] = useState(800);
  const [format, setFormat] = useState<ExportFormat>("image/webp");
  const [quality, setQuality] = useState(0.85);
  const [error, setError] = useState("");

  useEffect(() => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setFlipHorizontal(false);
    setFlipVertical(false);
    setCropArea(null);
    setError("");
  }, [imageUrl]);

  const handleCropComplete = useCallback(
    (_area: CropArea, pixels: CropArea) => {
      setCropArea(pixels);
      setOutputWidth(Math.max(1, Math.round(pixels.width)));
      setOutputHeight(Math.max(1, Math.round(pixels.height)));
    },
    [],
  );

  const aspect =
    aspectOption === "square"
      ? 1
      : aspectOption === "landscape"
        ? 4 / 3
        : aspectOption === "wide"
          ? 16 / 9
          : undefined;

  async function handleSave() {
    if (!cropArea) {
      setError("Wait for the image crop area to load, then try again.");
      return;
    }

    if (
      !Number.isInteger(outputWidth) ||
      !Number.isInteger(outputHeight) ||
      outputWidth < 1 ||
      outputHeight < 1 ||
      outputWidth > 8000 ||
      outputHeight > 8000
    ) {
      setError("Width and height must be between 1 and 8000 pixels.");
      return;
    }

    setError("");

    try {
      const blob = await createEditedImage(
        imageUrl,
        cropArea,
        rotation,
        flipHorizontal,
        flipVertical,
        outputWidth,
        outputHeight,
        format,
        quality,
      );

      const baseName =
        originalFilename.replace(/\.[^.]+$/, "") || "edited-image";
      const extension =
        format === "image/jpeg"
          ? "jpg"
          : format === "image/png"
            ? "png"
            : "webp";

      await onSave(
        new File([blob], `${baseName}-edited.${extension}`, {
          type: format,
        }),
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Could not save the edited image.",
      );
    }
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="image-editor-title"
        className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <header className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2
              id="image-editor-title"
              className="font-semibold text-slate-900"
            >
              Image Editor
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Edit a copy; the original asset will remain unchanged.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100 disabled:opacity-50"
            aria-label="Close image editor"
          >
            ×
          </button>
        </header>

        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-5 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="flex min-h-[300px] flex-col gap-3">
            <div className="relative min-h-[300px] flex-1 overflow-hidden rounded-xl bg-slate-950 sm:min-h-[420px]">
              <Cropper
                image={imageUrl}
                crop={crop}
                zoom={zoom}
                rotation={rotation}
                aspect={aspect}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
                transform={[
                  `translate(${crop.x}px, ${crop.y}px)`,
                  `rotateZ(${rotation}deg)`,
                  `rotateY(${flipHorizontal ? 180 : 0}deg)`,
                  `rotateX(${flipVertical ? 180 : 0}deg)`,
                  `scale(${zoom})`,
                ].join(" ")}
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="image-editor-zoom"
                className="text-sm font-medium text-slate-700"
              >
                Zoom: {zoom.toFixed(2)}×
              </label>
              <input
                id="image-editor-zoom"
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
                className="w-full"
              />
            </div>
          </div>

          <aside className="space-y-5">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Crop ratio
              </label>
              <select
                value={aspectOption}
                onChange={(event) =>
                  setAspectOption(event.target.value as AspectRatioOption)
                }
                disabled={isSaving}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="original">Original ratio</option>
                <option value="square">Square (1:1)</option>
                <option value="landscape">Landscape (4:3)</option>
                <option value="wide">Wide (16:9)</option>
              </select>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700">Rotate</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setRotation((value) => (value - 90 + 360) % 360)
                  }
                  disabled={isSaving}
                  className="rounded-lg border border-slate-300 px-2 py-2 text-sm hover:bg-slate-50"
                >
                  ↶ Left 90°
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((value) => (value + 90) % 360)}
                  disabled={isSaving}
                  className="rounded-lg border border-slate-300 px-2 py-2 text-sm hover:bg-slate-50"
                >
                  ↷ Right 90°
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700">Flip</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFlipHorizontal((value) => !value)}
                  disabled={isSaving}
                  className="rounded-lg border border-slate-300 px-2 py-2 text-sm hover:bg-slate-50"
                >
                  Horizontal
                </button>
                <button
                  type="button"
                  onClick={() => setFlipVertical((value) => !value)}
                  disabled={isSaving}
                  className="rounded-lg border border-slate-300 px-2 py-2 text-sm hover:bg-slate-50"
                >
                  Vertical
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700">
                Output dimensions
              </p>
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs text-slate-500">
                  Width
                  <input
                    type="number"
                    min={1}
                    max={8000}
                    value={outputWidth}
                    onChange={(event) =>
                      setOutputWidth(Number(event.target.value))
                    }
                    disabled={isSaving}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-900"
                  />
                </label>
                <label className="text-xs text-slate-500">
                  Height
                  <input
                    type="number"
                    min={1}
                    max={8000}
                    value={outputHeight}
                    onChange={(event) =>
                      setOutputHeight(Number(event.target.value))
                    }
                    disabled={isSaving}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm text-slate-900"
                  />
                </label>
              </div>
              <p className="text-xs text-slate-500">
                Maximum output dimension: 8000 × 8000 pixels.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">
                Output format
              </label>
              <select
                value={format}
                onChange={(event) =>
                  setFormat(event.target.value as ExportFormat)
                }
                disabled={isSaving}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="image/webp">WebP</option>
                <option value="image/jpeg">JPEG</option>
                <option value="image/png">PNG</option>
              </select>
            </div>

            {format !== "image/png" && (
              <div className="space-y-2">
                <label
                  htmlFor="image-editor-quality"
                  className="text-sm font-medium text-slate-700"
                >
                  Quality: {Math.round(quality * 100)}%
                </label>
                <input
                  id="image-editor-quality"
                  type="range"
                  min={0.4}
                  max={1}
                  step={0.05}
                  value={quality}
                  onChange={(event) => setQuality(Number(event.target.value))}
                  disabled={isSaving}
                  className="w-full"
                />
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
          </aside>
        </div>

        <footer className="flex flex-wrap justify-end gap-2 border-t border-slate-200 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleSave()}
            disabled={isSaving || !cropArea}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "Saving image..." : "Save as New Image"}
          </button>
        </footer>
      </section>
    </div>
  );
}
