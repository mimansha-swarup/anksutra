import { MeaningPage, meaningMetadata, meaningParams, type MeaningPageProps } from "@/components/meanings/meaning-page";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => meaningParams("life-path-number");
export const generateMetadata = (props: MeaningPageProps) => meaningMetadata("life-path-number", props);

export default function LifePathNumberPage(props: MeaningPageProps) {
  return <MeaningPage family="life-path-number" {...props} />;
}
