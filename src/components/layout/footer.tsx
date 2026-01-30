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
      { label: "Our Story", href: "#" },
      { label: "Craftsmanship", href: "#" },
      { label: "Blog", href: "#" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact Us", href: "#" },
      { label: "FAQ", href: "#" },
      { label: "Shipping & Returns", href: "#" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-muted/40 border-t">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex flex-col gap-4 md:col-span-2 lg:col-span-1">
             <Link href="/" className="flex items-center gap-2 mb-4">
                <LogoIcon className="h-8 w-8 text-primary" />
                <span className="font-bold font-headline text-2xl">
                Aurum
                </span>
            </Link>
            <p className="text-muted-foreground text-sm">
              Subscribe to our newsletter for updates on new collections and special offers.
            </p>
            <div className="flex w-full max-w-sm items-center space-x-2">
              <Input type="email" placeholder="Email" />
              <Button type="submit">Subscribe</Button>
            </div>
          </div>
          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="font-headline font-semibold mb-4">{section.title}</h3>
              <ul className="space-y-2">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 pt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Aurum Online. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <p className="text-xs text-muted-foreground">Payment Methods:</p>
            <div className="flex items-center gap-2">
                <div className="w-10 h-6 bg-gray-300 rounded-sm flex items-center justify-center text-xs">COD</div>
                <div className="w-10 h-6 bg-gray-300 rounded-sm flex items-center justify-center text-xs">EP</div>
                <div className="w-10 h-6 bg-gray-300 rounded-sm flex items-center justify-center text-xs">JC</div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
