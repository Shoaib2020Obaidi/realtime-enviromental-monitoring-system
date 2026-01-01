import { motion } from "framer-motion";
import { CssArt } from "@/components/CssArt";
import { Code, Cpu, Eye, Share2, Zap } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-black font-mono overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-primary animate-pulse" />
            <span className="font-bold tracking-widest text-lg">SHADOW_REALM</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary transition-colors">EXPERIMENTS</a>
            <a href="#" className="hover:text-primary transition-colors">ABOUT</a>
            <button className="bg-white/10 hover:bg-white/20 text-white px-4 py-1.5 rounded-sm transition-all border border-transparent hover:border-primary/50 text-xs tracking-wider">
              CONNECT_WALLET
            </button>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 pt-32 pb-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center min-h-[60vh]">
          {/* Text Content */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold tracking-wider border border-primary/20">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                LIVE RENDER
              </div>
              <h1 className="text-5xl md:text-7xl font-bold leading-tight tracking-tighter">
                PURE <span className="text-primary glitch-hover cursor-default">CSS</span><br />
                ARTISTRY
              </h1>
              <p className="text-muted-foreground text-lg md:text-xl max-w-md leading-relaxed">
                A single div. Thousands of shadows. 
                Exploring the limits of browser rendering engines through
                creative abuse of the box-shadow property.
              </p>
            </div>

            <div className="flex flex-wrap gap-4">
              <button className="bg-primary text-black font-bold px-8 py-4 rounded-sm hover:bg-primary/90 transition-all flex items-center gap-2 group">
                <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" />
                INSPECT ELEMENT
              </button>
              <button className="border border-white/20 hover:border-white/50 bg-white/5 hover:bg-white/10 px-8 py-4 rounded-sm transition-all flex items-center gap-2 text-white">
                <Code className="w-4 h-4" />
                VIEW SOURCE
              </button>
            </div>

            <div className="grid grid-cols-3 gap-8 pt-8 border-t border-white/10">
              <div>
                <div className="text-2xl font-bold text-white mb-1 font-pixel">1 DIV</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Element Count</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white mb-1 font-pixel">12KB</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">CSS Payload</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white mb-1 font-pixel">60FPS</div>
                <div className="text-xs text-muted-foreground uppercase tracking-wider">Animation</div>
              </div>
            </div>
          </motion.div>

          {/* The Art */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative group"
          >
            <div className="absolute -inset-1 bg-gradient-to-r from-primary to-secondary rounded-xl blur-xl opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative bg-card/50 backdrop-blur-xl border border-white/10 rounded-xl p-12 flex items-center justify-center min-h-[500px] overflow-hidden">
              <div className="absolute top-4 left-4 text-xs text-white/30 font-mono">
                <div className="flex gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/20"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/20"></div>
                </div>
                <code>root@shadow-realm:~/art# render --force</code>
              </div>
              
              <div className="scale-150 transform transition-transform duration-700 hover:scale-[1.6]">
                 <CssArt />
              </div>

              {/* Decorative grid lines */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>
            </div>
          </motion.div>
        </div>

        {/* Features Section */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-8 mt-32"
        >
          {[
            {
              icon: <Zap className="w-6 h-6 text-primary" />,
              title: "GPU Accelerated",
              desc: "Pushing the compositor thread to its absolute limits with complex shadow calculations."
            },
            {
              icon: <Cpu className="w-6 h-6 text-secondary" />,
              title: "Procedural Generation",
              desc: "Artworks generated via algorithms and rendered into a single style attribute."
            },
            {
              icon: <Share2 className="w-6 h-6 text-white" />,
              title: "Portable format",
              desc: "Copy paste a single HTML element to share your artwork anywhere on the web."
            }
          ].map((feature, i) => (
            <div key={i} className="bg-card/30 border border-white/5 p-8 rounded-lg hover:border-primary/30 transition-colors group">
              <div className="mb-4 bg-white/5 w-12 h-12 rounded flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </motion.div>
      </main>
      
      <footer className="border-t border-white/5 py-12 mt-20 bg-black/20">
        <div className="container mx-auto px-6 text-center text-muted-foreground text-sm">
          <p>© 2024 SHADOW_REALM. No pixels were harmed in the making of this div.</p>
        </div>
      </footer>
    </div>
  );
}
