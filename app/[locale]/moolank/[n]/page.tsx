import { MeaningPage, meaningMetadata, meaningParams, type MeaningPageProps } from "@/components/meanings/meaning-page";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => meaningParams("moolank");
export const generateMetadata = (props: MeaningPageProps) => meaningMetadata("moolank", props);

export default function MoolankPage(props: MeaningPageProps) {
  return <MeaningPage family="moolank" {...props} />;
}
