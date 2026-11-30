
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function BookCard({ book }) {
  const { readingList, dispatch } = useReadingList();

  const isSaved = readingList.some(
    (savedBook) => savedBook.id === book.id
  );

  const addToReadingList = () => {
    dispatch({
      type: 'ADD_BOOK',
      payload: book,
    });
  };

  return (
    <div className="book-card">
      <h3>{book.title}</h3>
      <p>By {book.author}</p>
      <p>{book.description || 'No description available.'}</p>
      <p>Genre: {book.genre?.name || 'Unknown'}</p>

      <Link to={`/books/${book.id}`}>View Details</Link>

      <button onClick={addToReadingList} disabled={isSaved}>
        {isSaved ? 'Added to Reading List' : 'Add to Reading List'}
      </button>
    </div>
  );
}

export default BookCard;
