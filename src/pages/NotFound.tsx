import { Helmet } from "react-helmet-async";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SearchBar } from "@/components/SearchBar";

const NotFound = () => (
  <div className="flex min-h-screen flex-col">
    <Helmet>
      <title>Page not found | Site Host Finder</title>
      <meta name="robots" content="noindex, follow" />
    </Helmet>
    <Header />
    <main className="flex-1 container max-w-2xl mx-auto px-4 py-16 text-center">
      <p className="font-mono text-sm text-muted-foreground">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold">This page doesn't exist</h1>
      <p className="mt-3 text-muted-foreground">
        The link may be old or mistyped. You can check a website's host below, or browse the{" "}
        <a href="/tools" className="text-primary hover:underline">tools</a>,{" "}
        <a href="/guides" className="text-primary hover:underline">guides</a> and{" "}
        <a href="/hosts" className="text-primary hover:underline">hosting provider pages</a>.
      </p>
      <div className="mt-8 flex justify-center">
        <SearchBar showExtras={false} />
      </div>
    </main>
    <Footer />
  </div>
);

export default NotFound;
