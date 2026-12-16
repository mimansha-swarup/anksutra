import { MeaningPage, meaningMetadata, meaningParams, type MeaningPageProps } from "@/components/meanings/meaning-page";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => meaningParams("name-number");
export const generateMetadata = (props: MeaningPageProps) => meaningMetadata("name-number", props);

export default function NameNumberPage(props: MeaningPageProps) {
  return <MeaningPage family="name-number" {...props} />;
}
