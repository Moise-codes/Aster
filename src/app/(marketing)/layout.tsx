import { SiteFooter } from "@/features/marketing/components/site-footer";
import { SiteHeader } from "@/features/marketing/components/site-header";

const MarketingLayout = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <div className="marketing-site relative flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
};

export default MarketingLayout;
