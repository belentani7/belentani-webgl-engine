/// <reference types="vite/client" />

interface Navigator {
  readonly gpu?: GPU;
}

interface GPU {
  requestAdapter(options?: GPURequestAdapterOptions): Promise<GPUAdapter | null>;
  getPreferredCanvasFormat(): GPUTextureFormat;
}

interface GPURequestAdapterOptions {
  powerPreference?: 'low-power' | 'high-performance';
  forceFallbackAdapter?: boolean;
}

interface GPUAdapter {
  requestDevice(descriptor?: GPUDeviceDescriptor): Promise<GPUDevice>;
  features: GPUSupportedFeatures;
  limits: GPUSupportedLimits;
  isFallbackAdapter: boolean;
}

interface GPUDeviceDescriptor {
  label?: string;
  requiredFeatures?: Iterable<GPUFeatureName>;
  requiredLimits?: Partial<GPUSupportedLimits>;
}

interface GPUSupportedFeatures {
  has(feature: GPUFeatureName): boolean;
  [Symbol.iterator](): IterableIterator<GPUFeatureName>;
}

interface GPUSupportedLimits {
  readonly maxTextureDimension2D: number;
  readonly maxBindGroups: number;
  readonly maxUniformBufferBindingSize: number;
  readonly maxStorageBufferBindingSize: number;
}

type GPUFeatureName =
  | 'depth-clip-control'
  | 'depth32float-stencil8'
  | 'texture-compression-bc'
  | 'texture-compression-etc2'
  | 'texture-compression-astc'
  | 'timestamp-query'
  | 'indirect-first-instance'
  | 'shader-f16'
  | 'rg11b10ufloat-renderable'
  | 'bgra8unorm-storage'
  | 'float32-filterable'
  | 'clip-distances'
  | 'dual-source-blending';

type GPUTextureFormat =
  | 'r8unorm' | 'r8snorm' | 'r8uint' | 'r8sint'
  | 'r16uint' | 'r16sint' | 'r16float'
  | 'rg8unorm' | 'rg8snorm' | 'rg8uint' | 'rg8sint'
  | 'rg16uint' | 'rg16sint' | 'rg16float'
  | 'rgba8unorm' | 'rgba8unorm-srgb' | 'rgba8snorm' | 'rgba8uint' | 'rgba8sint'
  | 'rgba16uint' | 'rgba16sint' | 'rgba16float'
  | 'bgra8unorm' | 'bgra8unorm-srgb'
  | 'depth16unorm' | 'depth24plus' | 'depth24plus-stencil8' | 'depth32float' | 'depth32float-stencil8';

interface GPUDevice {
  queue: GPUQueue;
  createBuffer(descriptor: GPUBufferDescriptor): GPUBuffer;
  createTexture(descriptor: GPUTextureDescriptor): GPUTexture;
  createBindGroupLayout(descriptor: GPUBindGroupLayoutDescriptor): GPUBindGroupLayout;
  createPipelineLayout(descriptor: GPUPipelineLayoutDescriptor): GPUPipelineLayout;
  createBindGroup(descriptor: GPUBindGroupDescriptor): GPUBindGroup;
  createShaderModule(descriptor: GPUShaderModuleDescriptor): GPUShaderModule;
  createComputePipeline(descriptor: GPUComputePipelineDescriptor): GPUComputePipeline;
  createRenderPipeline(descriptor: GPURenderPipelineDescriptor): GPURenderPipeline;
  createCommandEncoder(descriptor?: GPUCommandEncoderDescriptor): GPUCommandEncoder;
  createRenderBundleEncoder(descriptor: GPURenderBundleEncoderDescriptor): GPURenderBundleEncoder;
  destroy(): void;
  pushErrorScope(filter: GPUErrorFilter): void;
  popErrorScope(): Promise<GPUError | null>;
}

interface GPUQueue {
  submit(commandBuffers: Iterable<GPUCommandBuffer>): void;
  onSubmittedWorkDone(): Promise<void>;
  writeBuffer(buffer: GPUBuffer, bufferOffset: number, data: BufferSource, dataOffset?: number, size?: number): void;
  writeTexture(destination: GPUImageCopyTexture, data: BufferSource, dataLayout: GPUImageDataLayout, size: GPUExtent3D): void;
  copyExternalImageToTexture(source: GPUImageCopyExternalImage, destination: GPUImageCopyTexture, copySize: GPUExtent3D): void;
}

interface GPUBufferDescriptor {
  label?: string;
  size: number;
  usage: GPUBufferUsageFlags;
  mappedAtCreation?: boolean;
}

type GPUBufferUsageFlags =
  | 0
  | GPUBufferUsage.MAP_READ
  | GPUBufferUsage.MAP_WRITE
  | GPUBufferUsage.COPY_SRC
  | GPUBufferUsage.COPY_DST
  | GPUBufferUsage.INDEX
  | GPUBufferUsage.VERTEX
  | GPUBufferUsage.UNIFORM
  | GPUBufferUsage.STORAGE
  | GPUBufferUsage.INDIRECT
  | GPUBufferUsage.QUERY_RESOLVE;

interface GPUBufferUsage {
  readonly MAP_READ: 1;
  readonly MAP_WRITE: 2;
  readonly COPY_SRC: 4;
  readonly COPY_DST: 8;
  readonly INDEX: 16;
  readonly VERTEX: 32;
  readonly UNIFORM: 64;
  readonly STORAGE: 128;
  readonly INDIRECT: 256;
  readonly QUERY_RESOLVE: 512;
}

interface GPUTextureDescriptor {
  label?: string;
  size: GPUExtent3D;
  mipLevelCount?: number;
  sampleCount?: number;
  dimension?: GPUTextureDimension;
  format: GPUTextureFormat;
  usage: GPUTextureUsageFlags;
  viewFormats?: GPUTextureFormat[];
}

type GPUTextureUsageFlags =
  | 0
  | GPUTextureUsage.COPY_SRC
  | GPUTextureUsage.COPY_DST
  | GPUTextureUsage.TEXTURE_BINDING
  | GPUTextureUsage.STORAGE_BINDING
  | GPUTextureUsage.RENDER_ATTACHMENT;

interface GPUTextureUsage {
  readonly COPY_SRC: 1;
  readonly COPY_DST: 2;
  readonly TEXTURE_BINDING: 4;
  readonly STORAGE_BINDING: 8;
  readonly RENDER_ATTACHMENT: 16;
}

type GPUTextureDimension = '1d' | '2d' | '3d';

interface GPUExtent3D {
  width: number;
  height?: number;
  depthOrArrayLayers?: number;
}

interface GPUBindGroupLayoutDescriptor {
  label?: string;
  entries: Iterable<GPUBindGroupLayoutEntry>;
}

interface GPUBindGroupLayoutEntry {
  binding: number;
  visibility: GPUShaderStageFlags;
  buffer?: GPUBufferBindingLayout;
  sampler?: GPUSamplerBindingLayout;
  texture?: GPUTextureBindingLayout;
  storageTexture?: GPUStorageTextureBindingLayout;
  externalTexture?: GPUExternalTextureBindingLayout;
}

type GPUShaderStageFlags =
  | 0
  | GPUShaderStage.VERTEX
  | GPUShaderStage.FRAGMENT
  | GPUShaderStage.COMPUTE;

interface GPUShaderStage {
  readonly VERTEX: 1;
  readonly FRAGMENT: 2;
  readonly COMPUTE: 4;
}

interface GPUBufferBindingLayout {
  type?: 'uniform' | 'storage' | 'read-only-storage';
  hasDynamicOffset?: boolean;
  minBindingSize?: number;
}

interface GPUSamplerBindingLayout {
  type?: 'filtering' | 'non-filtering' | 'comparison';
}

interface GPUTextureBindingLayout {
  sampleType?: 'float' | 'unfilterable-float' | 'depth' | 'sint' | 'uint';
  viewDimension?: GPUTextureViewDimension;
  multisampled?: boolean;
}

type GPUTextureViewDimension = '1d' | '2d' | '2d-array' | 'cube' | 'cube-array' | '3d';

interface GPUStorageTextureBindingLayout {
  access?: 'write-only' | 'read-only' | 'read-write';
  format: GPUTextureFormat;
  viewDimension?: GPUTextureViewDimension;
}

interface GPUExternalTextureBindingLayout {}

interface GPUPipelineLayoutDescriptor {
  label?: string;
  bindGroupLayouts: Iterable<GPUBindGroupLayout>;
}

interface GPUBindGroupDescriptor {
  label?: string;
  layout: GPUBindGroupLayout;
  entries: Iterable<GPUBindGroupEntry>;
}

interface GPUBindGroupEntry {
  binding: number;
  resource: GPUBindingResource;
}

type GPUBindingResource =
  | GPUBufferBinding
  | GPUSampler
  | GPUTextureView
  | GPUExternalTexture;

interface GPUBufferBinding {
  buffer: GPUBuffer;
  offset?: number;
  size?: number;
}

interface GPUShaderModuleDescriptor {
  label?: string;
  code: string;
  sourceMap?: object;
  hints?: Iterable<GPUShaderModuleCompilationHint>;
}

interface GPUShaderModuleCompilationHint {
  layout: GPUPipelineLayout | GPUBindGroupLayout;
  vertex?: GPUVertexState;
  fragment?: GPUFragmentState;
  compute?: GPUComputeState;
}

interface GPUComputePipelineDescriptor {
  label?: string;
  layout: GPUPipelineLayout | 'auto';
  compute: GPUProgrammableStage;
}

interface GPURenderPipelineDescriptor {
  label?: string;
  layout: GPUPipelineLayout | 'auto';
  vertex: GPUVertexState;
  primitive?: GPUPrimitiveState;
  depthStencil?: GPUDepthStencilState;
  multisample?: GPUMultisampleState;
  fragment?: GPUFragmentState;
}

interface GPUProgrammableStage {
  module: GPUShaderModule;
  entryPoint: string;
  constants?: Record<string, GPUPipelineConstantValue>;
}

type GPUPipelineConstantValue = number | boolean | bigint;

interface GPUVertexState {
  module: GPUShaderModule;
  entryPoint: string;
  constants?: Record<string, GPUPipelineConstantValue>;
  buffers?: Iterable<GPUVertexBufferLayout>;
}

interface GPUVertexBufferLayout {
  arrayStride: number;
  stepMode?: 'vertex' | 'instance';
  attributes: Iterable<GPUVertexAttribute>;
}

interface GPUVertexAttribute {
  format: GPUVertexFormat;
  offset: number;
  shaderLocation: number;
}

type GPUVertexFormat =
  | 'uint8x2' | 'uint8x4'
  | 'sint8x2' | 'sint8x4'
  | 'unorm8x2' | 'unorm8x4' | 'snorm8x2' | 'snorm8x4'
  | 'uint16x2' | 'uint16x4'
  | 'sint16x2' | 'sint16x4'
  | 'unorm16x2' | 'unorm16x4' | 'snorm16x2' | 'snorm16x4'
  | 'float16x2' | 'float16x4'
  | 'float32' | 'float32x2' | 'float32x3' | 'float32x4'
  | 'uint32' | 'uint32x2' | 'uint32x3' | 'uint32x4'
  | 'sint32' | 'sint32x2' | 'sint32x3' | 'sint32x4';

interface GPUPrimitiveState {
  topology?: 'point-list' | 'line-list' | 'line-strip' | 'triangle-list' | 'triangle-strip';
  stripIndexFormat?: 'uint16' | 'uint32';
  frontFace?: 'ccw' | 'cw';
  cullMode?: 'none' | 'front' | 'back';
  unclippedDepth?: boolean;
  depthClipControl?: boolean;
}

interface GPUDepthStencilState {
  format: GPUTextureFormat;
  depthWriteEnabled?: boolean;
  depthCompare?: GPUCompareFunction;
  stencilFront?: GPUStencilFaceState;
  stencilBack?: GPUStencilFaceState;
  stencilReadMask?: number;
  stencilWriteMask?: number;
  depthBias?: number;
  depthBiasSlopeScale?: number;
  depthBiasClamp?: number;
}

type GPUCompareFunction = 'never' | 'less' | 'equal' | 'less-equal' | 'greater' | 'not-equal' | 'greater-equal' | 'always';

interface GPUStencilFaceState {
  compare?: GPUCompareFunction;
  failOp?: GPUStencilOperation;
  depthFailOp?: GPUStencilOperation;
  passOp?: GPUStencilOperation;
}

type GPUStencilOperation = 'keep' | 'zero' | 'replace' | 'invert' | 'increment-clamp' | 'decrement-clamp' | 'increment-wrap' | 'decrement-wrap';

interface GPUMultisampleState {
  count?: number;
  mask?: number;
  alphaToCoverageEnabled?: boolean;
}

interface GPUFragmentState {
  module: GPUShaderModule;
  entryPoint: string;
  constants?: Record<string, GPUPipelineConstantValue>;
  targets: Iterable<GPUColorTargetState>;
}

interface GPUColorTargetState {
  format: GPUTextureFormat;
  blend?: GPUBlendState;
  writeMask?: number;
}

interface GPUBlendState {
  color: GPUBlendComponent;
  alpha: GPUBlendComponent;
}

interface GPUBlendComponent {
  operation?: GPUBlendOperation;
  srcFactor?: GPUBlendFactor;
  dstFactor?: GPUBlendFactor;
}

type GPUBlendOperation = 'add' | 'subtract' | 'reverse-subtract' | 'min' | 'max';
type GPUBlendFactor = 'zero' | 'one' | 'src' | 'dst' | 'src-alpha' | 'dst-alpha' | 'one-minus-src' | 'one-minus-dst' | 'one-minus-src-alpha' | 'one-minus-dst-alpha';

interface GPUCommandEncoderDescriptor {
  label?: string;
}

interface GPUCommandEncoder {
  beginRenderPass(descriptor: GPURenderPassDescriptor): GPURenderPassEncoder;
  beginComputePass(descriptor?: GPUComputePassDescriptor): GPUComputePassEncoder;
  copyBufferToBuffer(source: GPUBuffer, sourceOffset: number, destination: GPUBuffer, destinationOffset: number, size: number): void;
  copyBufferToTexture(source: GPUImageCopyBuffer, destination: GPUImageCopyTexture, copySize: GPUExtent3D): void;
  copyTextureToBuffer(source: GPUImageCopyTexture, destination: GPUImageCopyBuffer, copySize: GPUExtent3D): void;
  copyTextureToTexture(source: GPUImageCopyTexture, destination: GPUImageCopyTexture, copySize: GPUExtent3D): void;
  finish(descriptor?: GPUCommandBufferDescriptor): GPUCommandBuffer;
  clearBuffer(buffer: GPUBuffer, offset?: number, size?: number): void;
}

interface GPUCommandBufferDescriptor {
  label?: string;
}

interface GPUCommandBuffer {}

interface GPURenderPassEncoder {
  setPipeline(pipeline: GPURenderPipeline): void;
  setBindGroup(index: number, bindGroup: GPUBindGroup, dynamicOffsets?: Iterable<number>): void;
  setVertexBuffer(slot: number, buffer: GPUBuffer, offset?: number, size?: number): void;
  setIndexBuffer(buffer: GPUBuffer, indexFormat: GPUIndexFormat, offset?: number, size?: number): void;
  draw(vertexCount: number, instanceCount?: number, firstVertex?: number, firstInstance?: number): void;
  drawIndexed(indexCount: number, instanceCount?: number, firstIndex?: number, baseVertex?: number, firstInstance?: number): void;
  drawIndirect(indirectBuffer: GPUBuffer, indirectOffset: number): void;
  drawIndexedIndirect(indirectBuffer: GPUBuffer, indirectOffset: number): void;
  end(): void;
}

type GPUIndexFormat = 'uint16' | 'uint32';

interface GPURenderPassDescriptor {
  label?: string;
  colorAttachments: Iterable<GPURenderPassColorAttachment>;
  depthStencilAttachment?: GPURenderPassDepthStencilAttachment;
  occlusionQuerySet?: GPUQuerySet;
}

interface GPURenderPassColorAttachment {
  view: GPUTextureView;
  resolveTarget?: GPUTextureView;
  loadOp: GPULoadOp;
  storeOp: GPUStoreOp;
  clearValue?: GPUColor;
}

interface GPURenderPassDepthStencilAttachment {
  view: GPUTextureView;
  depthLoadOp?: GPULoadOp;
  depthStoreOp?: GPUStoreOp;
  depthClearValue?: number;
  stencilLoadOp?: GPULoadOp;
  stencilStoreOp?: GPUStoreOp;
  stencilClearValue?: number;
}

type GPULoadOp = 'load' | 'clear';
type GPUStoreOp = 'store' | 'discard';

interface GPUColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface GPUComputePassEncoder {
  setPipeline(pipeline: GPUComputePipeline): void;
  setBindGroup(index: number, bindGroup: GPUBindGroup, dynamicOffsets?: Iterable<number>): void;
  dispatchWorkgroups(x: number, y?: number, z?: number): void;
  dispatchWorkgroupsIndirect(indirectBuffer: GPUBuffer, indirectOffset: number): void;
  end(): void;
}

interface GPURenderBundleEncoder {
  setPipeline(pipeline: GPURenderPipeline): void;
  setBindGroup(index: number, bindGroup: GPUBindGroup, dynamicOffsets?: Iterable<number>): void;
  setVertexBuffer(slot: number, buffer: GPUBuffer, offset?: number, size?: number): void;
  setIndexBuffer(buffer: GPUBuffer, indexFormat: GPUIndexFormat, offset?: number, size?: number): void;
  draw(vertexCount: number, instanceCount?: number, firstVertex?: number, firstInstance?: number): void;
  drawIndexed(indexCount: number, instanceCount?: number, firstIndex?: number, baseVertex?: number, firstInstance?: number): void;
  finish(descriptor?: GPURenderBundleDescriptor): GPURenderBundle;
}

interface GPURenderBundleDescriptor {
  label?: string;
}

interface GPURenderBundle {}

interface GPUImageCopyBuffer {
  buffer: GPUBuffer;
  offset?: number;
  bytesPerRow?: number;
  rowsPerImage?: number;
}

interface GPUImageCopyTexture {
  texture: GPUTexture;
  mipLevel?: number;
  origin?: GPUOrigin3D;
  aspect?: GPUTextureAspect;
}

interface GPUImageCopyExternalImage {
  source: ImageBitmap | HTMLCanvasElement | OffscreenCanvas | HTMLVideoElement;
  origin?: GPUOrigin2D;
}

interface GPUOrigin3D {
  x?: number;
  y?: number;
  z?: number;
}

interface GPUOrigin2D {
  x?: number;
  y?: number;
}

type GPUTextureAspect = 'all' | 'stencil-only' | 'depth-only';

interface GPUImageDataLayout {
  offset?: number;
  bytesPerRow: number;
  rowsPerImage?: number;
}

interface GPUQuerySet {
  destroy(): void;
}

interface GPUError {
  message: string;
}

type GPUErrorFilter = 'validation' | 'out-of-memory' | 'internal';

interface GPUTexture {
  createView(descriptor?: GPUTextureViewDescriptor): GPUTextureView;
  destroy(): void;
  width: number;
  height: number;
  depthOrArrayLayers: number;
  mipLevelCount: number;
  sampleCount: number;
  dimension: GPUTextureDimension;
  format: GPUTextureFormat;
  usage: GPUTextureUsageFlags;
}

interface GPUTextureViewDescriptor {
  label?: string;
  format?: GPUTextureFormat;
  dimension?: GPUTextureViewDimension;
  aspect?: GPUTextureAspect;
  baseMipLevel?: number;
  mipLevelCount?: number;
  baseArrayLayer?: number;
  arrayLayerCount?: number;
}

interface GPUTextureView {}

interface GPUBuffer {
  mapAsync(mode: GPUMapModeFlags, offset?: number, size?: number): Promise<void>;
  getMappedRange(offset?: number, size?: number): ArrayBuffer;
  unmap(): void;
  destroy(): void;
  size: number;
  usage: GPUBufferUsageFlags;
  mapState: 'unmapped' | 'pending' | 'mapped';
}

type GPUMapModeFlags = 0 | GPUMapMode.READ | GPUMapMode.WRITE;

interface GPUMapMode {
  readonly READ: 1;
  readonly WRITE: 2;
}

interface GPUSampler {}

interface GPURenderPipeline {}

interface GPUComputePipeline {}

interface GPUShaderModule {
  compilationInfo(): Promise<GPUCompilationInfo>;
}

interface GPUCompilationInfo {
  messages: Iterable<GPUCompilationMessage>;
}

interface GPUCompilationMessage {
  message: string;
  type: 'error' | 'warning' | 'info';
  lineNum: number;
  linePos: number;
  offset: number;
  length: number;
}

interface GPUPipelineLayout {}

interface GPUBindGroupLayout {}

interface GPURenderBundle {}

interface GPUExternalTexture {}

declare global {
  var __BELENTANI_TIER__: {
    getTier: () => 'low' | 'medium' | 'high';
    getConfig: (tier?: 'low' | 'medium' | 'high') => {
      dpr: number;
      maxParticles: number;
      postprocessing: boolean;
      multisampling: number;
      audioFFT: number;
      audioChannels: string[];
    };
    setTier: (tier: 'low' | 'medium' | 'high') => void;
  } | undefined;
}