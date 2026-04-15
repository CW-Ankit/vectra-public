"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HardDrive, Share2, Shield, Zap, Globe, Cpu, ArrowRight, PlayCircle } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { BrandToggle } from "@/components/brand-toggle";
import { Logo } from "@/components/logo";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300">
      {/* Premium Floating Navbar */}
      <div className="fixed top-4 left-0 right-0 z-50 px-4 flex justify-center pointer-events-none">
        <header className="w-full max-w-5xl h-16 flex items-center px-6 rounded-2xl border bg-background/80 backdrop-blur-md shadow-lg pointer-events-auto">
          <Logo />
          <nav className="ml-auto flex items-center gap-4 sm:gap-6">
            <Link className="text-sm font-medium hover:text-primary transition-colors hidden md:block" href="#features">
              Features
            </Link>
            <Link className="text-sm font-medium hover:text-primary transition-colors" href="/login">
              Login
            </Link>
            <Button asChild size="sm" className="rounded-full px-6">
              <Link href="/signup">Get Started</Link>
            </Button>
          </nav>
        </header>
      </div>

      <main className="flex-1 pt-24">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-40 overflow-hidden">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-8 text-center">
              <div className="inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium bg-muted/50 backdrop-blur-sm">
                <span className="flex h-2 w-2 rounded-full bg-primary mr-2 animate-pulse" />
                Vectra Web Prototype is Live
              </div>
              <div className="space-y-4 max-w-4xl">
                <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                  Unlimited Storage, <span className="text-primary italic">Decentralized</span> Spirit.
                </h1>
                <p className="mx-auto max-w-[800px] text-muted-foreground md:text-xl lg:text-2xl leading-relaxed">
                  The first file manager that leverages Telegram's infinite cloud infrastructure. 
                  Encrypted, local-first, and absolutely private.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <Button size="lg" className="rounded-full h-14 px-8 text-lg" asChild>
                  <Link href="/signup">
                    Start Your Heap <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" className="rounded-full h-14 px-8 text-lg bg-background" asChild>
                  <Link href="#features">
                    Watch Demo <PlayCircle className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>
              
              {/* Dashboard Preview Mockup */}
              <div className="relative mt-16 w-full max-w-5xl group">
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative rounded-xl border bg-card/50 backdrop-blur-sm aspect-[16/9] overflow-hidden shadow-2xl">
                  <div className="w-full h-8 bg-muted/50 border-b flex items-center px-4 gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <div className="flex items-center justify-center h-full text-muted-foreground animate-pulse font-medium">
                    Dashboard Interface Rendering...
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-20 md:py-32 bg-muted/30">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight md:text-5xl">
                  Why settle for 15GB?
                </h2>
                <p className="max-w-[800px] text-muted-foreground md:text-xl">
                  Vectra redefines digital storage by combining the scale of Telegram with the speed of local-first engineering.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-center gap-8 lg:grid-cols-3">
              <Card className="bg-background/50 backdrop-blur-sm hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Globe className="h-12 w-12 text-primary mb-4" />
                  <CardTitle>Infinite Cloud</CardTitle>
                  <CardDescription>
                    We use Telegram as your storage backbone. No caps, no subscription fees, just your data.
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card className="bg-background/50 backdrop-blur-sm hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Shield className="h-12 w-12 text-primary mb-4" />
                  <CardTitle>Privacy by Default</CardTitle>
                  <CardDescription>
                    Files are encrypted on your device. Telegram sees nothing but encrypted blobs of data.
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card className="bg-background/50 backdrop-blur-sm hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Cpu className="h-12 w-12 text-primary mb-4" />
                  <CardTitle>Local Performance</CardTitle>
                  <CardDescription>
                    Architecture inspired by Heaper. Metadata stays local for instant browsing and linking.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="w-full py-20 md:py-32">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="rounded-3xl bg-primary px-6 py-12 md:px-12 md:py-20 text-center text-primary-foreground relative overflow-hidden shadow-2xl">
               <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
               <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-black/10 rounded-full blur-3xl" />
               
               <h2 className="text-3xl font-bold tracking-tight sm:text-5xl mb-6 relative z-10">
                Ready to free your files?
              </h2>
              <p className="mx-auto max-w-[600px] mb-10 text-primary-foreground/80 text-lg md:text-xl relative z-10">
                Join thousands of gardeners building their digital heaps on Vectra. Start for free today.
              </p>
              <div className="flex flex-wrap justify-center gap-4 relative z-10">
                <Button size="lg" variant="secondary" className="rounded-full h-14 px-8 text-lg" asChild>
                  <Link href="/signup">Create Free Account</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with Theme Toggle */}
      <footer className="border-t py-12 bg-background">
        <div className="container px-4 md:px-6 mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex flex-col items-center md:items-start gap-4">
              <Logo />
              <p className="text-sm text-muted-foreground max-w-xs text-center md:text-left">
                The future of local-first, decentralized file management.
              </p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-8 text-sm font-medium">
              <Link href="#" className="hover:text-primary transition-colors">Features</Link>
              <Link href="#" className="hover:text-primary transition-colors">Security</Link>
              <Link href="#" className="hover:text-primary transition-colors">Open Source</Link>
              <Link href="#" className="hover:text-primary transition-colors">Documentation</Link>
            </div>

            <div className="flex items-center gap-4">
              <BrandToggle />
              <div className="w-px h-4 bg-border" />
              <span className="text-sm text-muted-foreground">Appearance</span>
              <ThemeToggle />
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-muted-foreground">
              © 2026 Vectra Labs. Built for the open web.
            </p>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <Link href="#" className="hover:underline underline-offset-4">Privacy Policy</Link>
              <Link href="#" className="hover:underline underline-offset-4">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
