
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';

function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();

  const removeBook = (bookId) => {
    dispatch({
      type: 'REMOVE_BOOK',
      payload: bookId,
    });
  };

  const clearReadingList = () => {
    dispatch({ type: 'CLEAR_LIST' });
  };

  return (
    <div className="page-container">
      <h1>My Reading List</h1>

      <p>You have saved {readingList.length} book(s).</p>

      {readingList.length === 0 ? (
        <div>
          <p>Your reading list is empty.</p>
          <Link to="/">Browse Books</Link>
        </div>
      ) : (
        <>
          <button onClick={clearReadingList}>
            Clear Reading List
          </button>

          <div className="book-grid">
            {readingList.map((book) => (
              <div className="book-card" key={book.id}>
                <h3>{book.title}</h3>
                <p>By {book.author}</p>
                <p>Genre: {book.genre?.name || 'Unknown'}</p>

                <Link to={`/books/${book.id}`}>
                  View Details
                </Link>

                <button onClick={() => removeBook(book.id)}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default ReadingListPage;
