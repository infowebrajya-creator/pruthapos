import React from "react";
import { navigateTo } from "../../lib/router";

export interface ShimImageProps {
  src: string;
  alt: string;
  fill?: boolean;
  priority?: boolean;
  sizes?: string;
  width?: number;
  height?: number;
  className?: string;
  style?: React.CSSProperties;
  [key: string]: any;
}

export function WebsiteImage({
  src,
  alt,
  fill,
  priority,
  sizes: _sizes,
  className = "",
  style,
  ...rest
}: ShimImageProps) {
  const fillStyle: React.CSSProperties = fill
    ? {
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        ...style,
      }
    : style || {};

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={fillStyle}
      loading={priority ? "eager" : "lazy"}
      {...rest}
    />
  );
}

export interface ShimLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  [key: string]: any;
}

export function WebsiteLink({ href, children, onClick, className, ...rest }: ShimLinkProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (e.defaultPrevented) return;
    if (href.startsWith("#")) {
      return;
    }
    if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return;
    }
    e.preventDefault();
    navigateTo(href);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <a href={href} onClick={handleClick} className={className} {...rest}>
      {children}
    </a>
  );
}
