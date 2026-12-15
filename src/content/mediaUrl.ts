// Built-in photos ship with the site under /images. Photos uploaded from the admin (ids start with "u-") are served from /media.
export const mediaBase = (id: string): string => (id.startsWith("u-") ? "/media" : "/images");
export const UPLOAD_WIDTHS = [480, 768, 1200, 1920] as const;
