import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findResource, RESOURCES } from "@/features/admin/resources";
import { ResourcePage } from "@/features/admin/resources/ResourcePage";

type Props = PageProps<"/admin/[resource]">;

export const generateStaticParams = () => RESOURCES.map(({ path }) => ({ resource: path }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: findResource((await params).resource)?.label };
}

// Rendered only after sign-in, so there is no shell to validate.
export const instant = false;

export default async function Page({ params }: Props) {
  const { resource } = await params;
  if (!findResource(resource)) notFound();
  return <ResourcePage path={resource} />;
}
