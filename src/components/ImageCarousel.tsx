import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Camera } from 'lucide-react';
import type { ImageItem } from '../types'; // Supposons que ImageItem est défini ici ou dans types.ts

interface ImageCarouselProps {
    images: ImageItem[]; 
    title: string;
}

const ImageCarousel: React.FC<ImageCarouselProps> = ({ images, title }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const nextImage = () => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
    };

    const prevImage = () => {
        // La logique pour boucler vers la fin si on est à 0
        setCurrentIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
    };

    if (!images || images.length === 0) {
        return (
            <div className="w-full h-full bg-gray-700 flex flex-col items-center justify-center font-semibold text-gray-400 p-4">
                <Camera className="w-6 h-6 mb-2" />
                <span>Aucune image</span>
            </div>
        );
    }

    const currentImage = images[currentIndex];

    return (
        <div className="relative w-full h-full">
            {/* 1. Affichage de l'image actuelle */}
            <img 
                src={currentImage.url} 
                alt={`${title} - Image ${currentIndex + 1}`} 
                className="w-full h-full object-cover rounded-t-2xl" 
            />

            {/* 2. Affichage de la position (Ex: 1/3) */}
            <div className="absolute top-3 left-3 bg-black bg-opacity-50 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                {currentIndex + 1} / {images.length}
            </div>

            {/* 3. Boutons de Navigation (si plus d'une image) */}
            {images.length > 1 && (
                <>
                    <button
                        onClick={prevImage}
                        className="absolute left-0 top-1/2 transform -translate-y-1/2 p-2 bg-black bg-opacity-50 text-white rounded-r-lg hover:bg-opacity-75 transition z-10"
                        aria-label="Image précédente"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button
                        onClick={nextImage}
                        className="absolute right-0 top-1/2 transform -translate-y-1/2 p-2 bg-black bg-opacity-50 text-white rounded-l-lg hover:bg-opacity-75 transition z-10"
                        aria-label="Image suivante"
                    >
                        <ChevronRight className="w-6 h-6" />
                    </button>
                </>
            )}
        </div>
    );
};

export default ImageCarousel;