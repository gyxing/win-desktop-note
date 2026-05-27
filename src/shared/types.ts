/** 单张桌面贴纸的数据结构。 */
export type Note = {
  /** 贴纸唯一标识，用于更新、删除和持久化定位。 */
  id: string;
  /** 贴纸的纯文本内容。 */
  text: string;
  /** 贴纸相对透明窗口左上角的横向位置，单位为像素。 */
  x: number;
  /** 贴纸相对透明窗口左上角的纵向位置，单位为像素。 */
  y: number;
  /** 贴纸层级，数值越大越靠上显示。 */
  zIndex: number;
  /** 是否置顶；置顶贴纸会优先出现在桌面可见区域。 */
  pinned: boolean;
  /** 贴纸背景色，使用 CSS 颜色值。 */
  color: string;
  /** 创建时间戳，单位为毫秒。 */
  createdAt: number;
  /** 最近更新时间戳，单位为毫秒，用于排序和恢复显示。 */
  updatedAt: number;
};

/** 桌面贴纸显示和交互偏好设置。 */
export type Settings = {
  /** 桌面上最多直接显示多少张贴纸。 */
  maxVisibleNotes: number;
  /** 每张贴纸在非编辑态最多显示多少行文字。 */
  maxLinesPerNote: number;
  /** 是否只显示已置顶的贴纸。 */
  showPinnedOnly: boolean;
  /** 贴纸整体透明度，范围通常为 0.35 到 1。 */
  opacity: number;
  /** 贴纸文字字号，单位为像素。 */
  fontSize: number;
};

/** 应用完整持久化状态。 */
export type AppState = {
  /** 状态结构版本，用于默认配置变更时迁移旧本地数据。 */
  schemaVersion: number;
  /** 所有贴纸数据，包括桌面可见和收纳区隐藏的贴纸。 */
  notes: Note[];
  /** 当前用户的显示设置。 */
  settings: Settings;
};

/** Electron preload 暴露给前端的安全接口。 */
export type WinNoteApi = {
  /** 从本地 JSON 文件读取应用状态。 */
  loadState: () => Promise<AppState>;
  /** 将应用状态保存到本地 JSON 文件。 */
  saveState: (state: AppState) => Promise<void>;
};
