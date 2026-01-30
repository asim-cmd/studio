import Link from "next/link";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { LogoIcon } from "../icons";

const footerLinks = [
  {
    title: "Shop",
    links: [
      { label: "Rings", href: "/shop?category=rings" },
      { label: "Necklaces", href: "/shop?category=necklaces" },
      { label: "Bracelets", href: "/shop?category=bracelets" },
      { label: "Earrings", href: "/shop?category=earrings" },
    ],
  },
  {
    title: "About Us",
    links: [
      { label: "Our Story", href: "/about" },
      { label: "Contact Us", href: "/contact" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Shipping & Returns", href: "/shipping-returns" },
      { label: "My Account", href: "/account" },
      { label: "Admin Login", href: "/admin" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-muted/40 border-t">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="flex flex-col gap-4 md:col-span-2 lg:col-span-2">
             <Link href="/" className="flex items-center gap-2 mb-4">
                <LogoIcon className="h-8 w-8 text-primary" />
                <span className="font-bold font-headline text-2xl">
                Aurum
                </span>
            </Link>
            <p className="text-muted-foreground text-sm max-w-sm">
              Subscribe to our newsletter for updates on new collections and special offers on the finest jewelry.
            </p>
            <div className="flex w-full max-w-sm items-center space-x-2">
              <Input type="email" placeholder="Enter your email" />
              <Button type="submit">Subscribe</Button>
            </div>
          </div>
          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="font-headline font-semibold mb-6 text-lg">{section.title}</h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} Aurum Online. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
