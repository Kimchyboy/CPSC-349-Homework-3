import { useState, useEffect } from "react"
import './App.css';

const KEY = "2f90c25c13ca3dd7033ccf920cbb57b8";
const URL = "https://api.themoviedb.org/3";

function App() {
  const [userInput, setUserInput] = useState("");
  const [movies, setMovies] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortBy, setSortBy] = useState("Sort By");


  useEffect(() => {
    getMovies(1);
  }, []);


  useEffect(() => {
    if (userInput.length > 0) {
      searchMovies(userInput,1);
    }
    else {
      getMovies(1);
    }
  }, [userInput])

  useEffect(() => {
    if (userInput === "") {
      getMovies(1);
    }
    else {
      searchMovies (userInput, 1);
    }
  },[sortBy])

  function sortResults(movies) {
    if (sortBy === "Sort By") {
        return movies;
    }

    const [field, direction] = sortBy.split(".");

    return [...movies].sort((a, b) => {
      let valA, valB;
      if (field === "primary_release_date") {
        valA = new Date(a.release_date);
        valB = new Date(b.release_date);
      } else if (field === "vote_average") {
        valA = a.vote_average;
        valB = b.vote_average;
      }
      return direction === "asc" ? valA - valB : valB - valA;
    });
  }

  async function getMovies(page) {
    let sortParam = sortBy !== "Sort By" ? `&sort_by=${sortBy}` : "";
    const res = await fetch(`${URL}/discover/movie?api_key=${KEY}&page=${page}${sortParam}`);
    const data = await res.json();

    setMovies(data.results);
    setCurrentPage(data.page);
    setTotalPages(data.total_pages);
  }

  async function searchMovies(query, page) {
    const res = await fetch(`${URL}/search/movie?api_key=${KEY}&query=${query}&page=${page}`);
    const data = await res.json();

    setMovies(sortResults(data.results));
    setCurrentPage(data.page);
    setTotalPages(data.total_pages);
  }

  function handlePrev() {
    if (userInput === "") {
      getMovies(currentPage - 1);
    } else {
      searchMovies(userInput, currentPage - 1);
    }
  }

  function handleNext() {
    if (userInput === "") {
      getMovies(currentPage + 1);
    } else {
      searchMovies(userInput, currentPage + 1);
    }
  }

  
  return (
    <div>
      <header className = "headerBox">
          <div className = "movieExplBox">
              <h1>Movie Explorer</h1>
          </div>

          <div className = "searchAndSortBox">
              <input placeholder="Search for a movie..." value = {userInput} onChange = {(e) => setUserInput(e.target.value)} className = "inputBox" id = "searchInput"/> 
              <select className="sortByBox" value={sortBy} onChange = {(e) => setSortBy(e.target.value)}>
                  <option>Sort By</option>
                  <option value="primary_release_date.desc">Release Date (Asc)</option>
                  <option value="primary_release_date.asc">Release Date (Desc)</option>
                  <option value="vote_average.desc">Rating (Asc)</option>
                  <option value="vote_average.asc">Rating (Desc)</option>
              </select>
          </div>
      </header>

      <div className="movieBox">
        {movies.map((movie) => (
          <div className="movieCard" key={movie.id}>
            <img
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={movie.title}
              width="200"
              style={{ borderRadius: "9px" }}
            />
            <div className="movieCardSpacing">
              <h3>{movie.title}</h3>
              <p>Release Date: {movie.release_date}</p>
              <p>Rating: {movie.vote_average.toFixed(1)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className = "buttons">
          <button className = "prevBtn" onClick = {handlePrev} disabled={currentPage === 1}>Previous</button>
          <span className = "pageNum">Page {currentPage} of {totalPages} </span>
          <button className = "nextBtn" onClick = {handleNext} disabled={currentPage === totalPages}>Next</button>
      </div>
    </div>
  );
}

export default App;
