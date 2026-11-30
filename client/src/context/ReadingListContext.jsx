
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from 'react';

const ReadingListContext = createContext(null);

const getInitialReadingList = () => {
  try {
    const savedList = localStorage.getItem('readingList');
    return savedList ? JSON.parse(savedList) : [];
  } catch (error) {
    console.error('Error loading reading list:', error);
    return [];
  }
};

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.some((book) => book.id === action.payload.id)) {
        return state;
      }
      return [...state, action.payload];

    case 'REMOVE_BOOK':
      return state.filter((book) => book.id !== action.payload);

    case 'CLEAR_LIST':
      return [];

    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(
    readingListReducer,
    undefined,
    getInitialReadingList
  );

  useEffect(() => {
    localStorage.setItem('readingList', JSON.stringify(readingList));
  }, [readingList]);

  return (
    <ReadingListContext.Provider value={{ readingList, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);

  if (!context) {
    throw new Error(
      'useReadingList must be used inside ReadingListProvider'
    );
  }

  return context;
}
