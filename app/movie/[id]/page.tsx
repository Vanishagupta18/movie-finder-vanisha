import MovieDetailsView from "@/app/movie/[id]/MovieDetailsView";

interface MovieDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function MovieDetailsPage({ params }: MovieDetailsPageProps) {
  const { id } = await params;
  return <MovieDetailsView id={id} />;
}
