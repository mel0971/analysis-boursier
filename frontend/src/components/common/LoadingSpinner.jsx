/**
 * Composant de chargement simple et élégant
 * Affiche un spinner animé avec message
 */
export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-50">
      {/* Spinner animé */}
      <div className="relative w-16 h-16 mb-6">
        <div className="absolute inset-0 rounded-full border-4 border-neutral-200"></div>
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-500 animate-spin"></div>
      </div>

      {/* Texte */}
      <h2 className="text-2xl font-bold text-neutral-900 mb-2">
        Chargement...
      </h2>
      <p className="text-neutral-600">
        Récupération des données depuis le backend
      </p>
    </div>
  );
}