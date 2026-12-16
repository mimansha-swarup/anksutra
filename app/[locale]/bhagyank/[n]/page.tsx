import { MeaningPage, meaningMetadata, meaningParams, type MeaningPageProps } from "@/components/meanings/meaning-page";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => meaningParams("bhagyank");
export const generateMetadata = (props: MeaningPageProps) => meaningMetadata("bhagyank", props);

export default function BhagyankPage(props: MeaningPageProps) {
  return <MeaningPage family="bhagyank" {...props} />;
}
