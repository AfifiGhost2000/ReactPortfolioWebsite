import React, { useState } from 'react';
import {
  FaChevronLeft,
  FaChevronRight,
  FaSearch,
  FaStar,
  FaBookOpen,
  FaCalendarAlt,
} from 'react-icons/fa';

// A personal bookshelf section that matches the site's dark card-based style
export default function More() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const books = [
    {
      id: 1,
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      coverColor: 'from-emerald-400 to-teal-600',
      rating: 5,
      dateRead: 'Jan 2024',
      comment:
        "A masterpiece of American literature. The symbolism and prose are absolutely stunning. Fitzgerald's critique of the American Dream remains incredibly relevant today.",
    },
    {
      id: 2,
      title: '1984',
      author: 'George Orwell',
      coverColor: 'from-slate-600 to-slate-800',
      rating: 5,
      dateRead: 'Feb 2024',
      comment:
        "Chillingly prophetic and deeply disturbing. Orwell's vision of totalitarianism is more relevant than ever. A must-read for understanding modern surveillance society.",
    },
    {
      id: 3,
      title: 'To Kill a Mockingbird',
      author: 'Harper Lee',
      coverColor: 'from-rose-400 to-red-600',
      rating: 5,
      dateRead: 'Mar 2024',
      comment:
        'A powerful exploration of racial injustice and moral growth. Scout’s perspective makes complex themes accessible and deeply moving.',
    },
    {
      id: 4,
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      coverColor: 'from-purple-400 to-indigo-600',
      rating: 4,
      dateRead: 'Apr 2024',
      comment:
        'Witty, romantic, and surprisingly modern. Austen’s social commentary wrapped in a love story is brilliant. Elizabeth Bennet is an iconic character.',
    },
    {
      id: 5,
      title: 'The Catcher in the Rye',
      author: 'J.D. Salinger',
      coverColor: 'from-amber-400 to-orange-600',
      rating: 4,
      dateRead: 'May 2024',
      comment:
        "Holden's voice is unforgettable. A raw and honest portrayal of teenage angst and alienation that still resonates with readers today.",
    },
    {
      id: 6,
      title: 'Brave New World',
      author: 'Aldous Huxley',
      coverColor: 'from-blue-400 to-blue-700',
      rating: 5,
      dateRead: 'Jun 2024',
      comment:
        'A dystopia that feels unsettlingly close to reality. Huxley’s exploration of happiness vs. freedom is thought-provoking and brilliantly executed.',
    },
    {
      id: 7,
      title: 'The Hobbit',
      author: 'J.R.R. Tolkien',
      coverColor: 'from-teal-500 to-green-700',
      rating: 5,
      dateRead: 'Jul 2024',
      comment:
        'A delightful adventure that sparked my love for fantasy. Bilbo’s journey from comfort to courage is inspiring and beautifully written.',
    },
    {
      id: 8,
      title: 'Fahrenheit 451',
      author: 'Ray Bradbury',
      coverColor: 'from-orange-500 to-red-700',
      rating: 4,
      dateRead: 'Aug 2024',
      comment:
        'A haunting warning about censorship and the death of critical thinking. Bradbury’s prose is poetic and his message is urgent.',
    },
  ];

  const filteredBooks = books.filter(
    (book) =>
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const safeIndex = filteredBooks.length === 0 ? 0 : currentIndex % filteredBooks.length;
  const currentBook = filteredBooks[safeIndex] || books[0];

  const handleNext = () => {
    if (filteredBooks.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % filteredBooks.length);
  };

  const handlePrev = () => {
    if (filteredBooks.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + filteredBooks.length) % filteredBooks.length);
  };

  const renderStars = (rating) =>
    [...Array(5)].map((_, i) => (
      <FaStar
        key={i}
        className={`w-5 h-5 ${
          i < rating ? 'text-yellow-400' : 'text-zinc-600 dark:text-zinc-700'
        }`}
      />
    ));

  return (
    <section className="more-section" style={{ marginTop: '3rem', marginBottom: '3rem' }}>
      <div className="max-w-6xl mx-auto px-4 md:px-6">
        {/* Header */}
        <div className="text-center mb-8 md:mb-10">
          <div className="flex items-center justify-center gap-3 mb-3">
            <FaBookOpen className="w-8 h-8 text-blue-400" />
            <h1 className="text-3xl md:text-4xl font-bold" style={{ color: 'var(--title)' }}>
              My Reading Journey
            </h1>
          </div>
          <p className="text-sm md:text-base " style={{ color: 'var(--subtitle)' }}>
            A curated selection of books that have shaped how I think and build software.
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8 max-w-md mx-auto">
          <div className="relative">
            <span><FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-zinc-500 w-4 h-4" /></span>
            <input
              type="text"
              placeholder="Search by title or author..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentIndex(0);
              }}
              className="w-full pl-12 pr-4 py-2 rounded-full bg-transparent border border-zinc-700/60 text-sm md:text-base"
              style={{ color: 'var(--title)', paddingLeft: '4rem' }}
            />
          </div>
        </div>

        {/* Book Display Card */}
        <div className="card" style={{ marginTop: '2rem' }}>
          <div className="grid md:grid-cols-2 gap-6 md:gap-10 items-stretch">
            {/* Book Cover */}
            <div className="flex items-center justify-center">
              <div
                className={`relative w-52 h-80 md:w-64 md:h-96 bg-gradient-to-br ${currentBook.coverColor} rounded-2xl shadow-2xl transform rotate-2 hover:rotate-0 transition-transform duration-300`}
              >
                <div className="absolute inset-0 bg-black/25 rounded-2xl" />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-white">
                  <div className="w-full h-full border-4 border-white/30 rounded-xl flex flex-col items-center justify-center">
                    <FaBookOpen className="w-16 h-16 mb-4 opacity-80" />
                    <h3 className="text-xl md:text-2xl font-bold text-center leading-tight">
                      {currentBook.title}
                    </h3>
                  </div>
                </div>
                {/* Book spine effect */}
                <div className="absolute left-0 top-0 bottom-0 w-5 bg-black/30 rounded-l-2xl" />
              </div>
            </div>

            {/* Book Details */}
            <div className="flex flex-col justify-center space-y-4 md:space-y-6">
              <div>
                <h2
                  className="text-2xl md:text-3xl font-bold mb-1"
                  style={{ color: 'var(--title)' }}
                >
                  {currentBook.title}
                </h2>
                <p className="text-base md:text-lg" style={{ color: 'var(--subtitle)' }}>
                  by {currentBook.author}
                </p>
              </div>

              {/* Rating */}
              <div>
                <p className="text-xs md:text-sm mb-1 font-semibold" style={{ color: 'var(--subtitle)' }}>
                  MY RATING
                </p>
                <div className="flex gap-1">{renderStars(currentBook.rating)}</div>
              </div>

              {/* Date Read */}
              <div className="flex items-center gap-2" style={{ color: 'var(--subtitle)' }}>
                <FaCalendarAlt className="w-4 h-4" />
                <span className="text-sm md:text-base">Read in {currentBook.dateRead}</span>
              </div>

              {/* Comment */}
              <div>
                <p className="text-xs md:text-sm mb-2 font-semibold" style={{ color: 'var(--subtitle)' }}>
                  MY THOUGHTS
                </p>
                <div
                  className="rounded-xl p-3 md:p-4"
                  style={{
                    backgroundColor: 'var(--card-hover)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <p className="text-sm md:text-base leading-relaxed" style={{ color: 'var(--title)' }}>
                    {currentBook.comment}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <button
            onClick={handlePrev}
            className="group bg-transparent hover:bg-zinc-800/60 text-white p-3 md:p-4 rounded-full border border-zinc-700/70 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={filteredBooks.length <= 1}
          >
            <FaChevronLeft className="w-5 h-5 md:w-6 md:h-6" />
          </button>

          <div className="px-4 py-2 rounded-full border border-zinc-700/70 bg-transparent">
            <span className="text-sm md:text-base" style={{ color: 'var(--title)' }}>
              {filteredBooks.length === 0 ? '0 / 0' : `${safeIndex + 1} / ${filteredBooks.length}`}
            </span>
          </div>

          <button
            onClick={handleNext}
            className="group bg-transparent hover:bg-zinc-800/60 text-white p-3 md:p-4 rounded-full border border-zinc-700/70 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            disabled={filteredBooks.length <= 1}
          >
            <FaChevronRight className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        </div>

        {/* Book Thumbnails */}
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2 justify-center">
          {filteredBooks.map((book, index) => (
            <button
              key={book.id}
              type="button"
              onClick={() => setCurrentIndex(index)}
              className={`flex-shrink-0 w-14 h-20 md:w-16 md:h-24 bg-gradient-to-br ${book.coverColor} rounded-lg shadow-lg transition-all duration-200 ${
                index === safeIndex
                  ? 'ring-2 ring-blue-400 scale-105'
                  : 'opacity-60 hover:opacity-100 hover:scale-105'
              }`}
            >
              <div className="w-full h-full border-2 border-white/30 rounded-lg" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}


