declare module 'penthouse' {
  import { Page, Viewport } from 'puppeteer';

  interface PenthouseOptions {
    url?: string;
    cssString?: string;
    width?: number;
    height?: number;
    forceInclude?: string[];
    userAgent?: string;
    customHeaders?: Record<string, string>;
    timeout?: number;
    page?: Page;
    puppeteer?: any;
  }

  function penthouse(options: PenthouseOptions): Promise<string>;
  export = penthouse;
}

declare module 'sirv' {
  import { RequestHandler } from 'express';
  interface SirvOptions {
    dev?: boolean;
    etag?: boolean;
    dotfiles?: boolean;
    single?: boolean | string;
    ignores?: string[] | false;
  }
  function sirv(dir: string, opts?: SirvOptions): RequestHandler;
  export = sirv;
}
