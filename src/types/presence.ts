import type { ActivationPage, ProjectCollaborator, ProjectAccessMode, CanvasCommentThread } from './editor.ts';

export interface PresenceUser {
  userId: string;
  name: string;
  email: string;
  role: 'superadmin' | 'editor' | 'viewer' | 'gate';
  avatarUrl?: string;
  initials: string;
  color: string;
  projectId: string;
  activePageIndex: number;
  activePageTitle?: string;
  selectedWidgetId: string | null;
  selectedWidgetType?: string | null;
  isAdjustingWidget?: boolean;
  viewport?: {
    scrollLeft: number;
    scrollTop: number;
    zoom: number;
  };
  lastActiveAt: number;
}

export interface CanvasSyncPayload {
  projectId: string;
  rev: number;
  actorId: string;
  actorName: string;
  title?: string;
  slug?: string;
  pages: ActivationPage[];
  updatedAt: number;
}

export type PresenceClientMessage =
  | { type: 'join'; payload: PresenceUser }
  | { type: 'heartbeat'; payload: Partial<PresenceUser> }
  | { type: 'action'; action: 'navigate_page' | 'select_widget' | 'adjust_widget'; targetId?: string | number }
  | { type: 'canvas_sync'; payload: CanvasSyncPayload }
  | { type: 'leave' };

export type PresenceServerMessage =
  | { type: 'presence_state'; users: PresenceUser[] }
  | { type: 'user_joined'; user: PresenceUser }
  | { type: 'user_left'; userId: string }
  | { type: 'user_updated'; user: PresenceUser }
  | { type: 'user_action'; userId: string; action: string; targetId?: string | number }
  | { type: 'canvas_sync'; payload: CanvasSyncPayload }
  | { type: 'collaborators_updated'; projectId: string; collaborators: ProjectCollaborator[]; access_mode: ProjectAccessMode }
  | { type: 'comments_updated'; projectId: string; comments: CanvasCommentThread[]; actorName?: string; threadId?: string };

