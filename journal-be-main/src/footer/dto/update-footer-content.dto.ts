export class UpdateFooterContentDto {
  section?: string;
  title?: string;
  content?: string;
  links?: Array<{ label: string; url: string }>;
  socialLinks?: Array<{ platform: string; url: string; icon?: string }>;
  order?: number;
}


