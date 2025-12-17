import React, { useState } from "react";

import axios from "axios";

import "../githubProfileFinder/gitHubProfileFinder.css";

const GitHubProfileFinder = () => {
  const [username, setUsername] = useState("");

  const [userData, setUserData] = useState(null);

  const [repos, setRepos] = useState([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(null);

  const getAllData = () => {
    setLoading(true);
    setError(null);
    setUserData(null);
    setRepos([]);

    if (!username) {
      setError("Please enter a username");
      setLoading(false);
      return;
    }

    axios
      .get(`https://api.github.com/users/${username}`)
      .then((response) => {
        const user = response.data;
        setUserData(user);

        return axios.get(`${user.repos_url}?sort=updated&per`);
      })
      .then((repositoryResponse) => {
        setRepos(repositoryResponse.data);
      })
      .catch((err) => {
        if (err.response && err.response.status === 404) {
          setError("User not found");
        } else {
          setError(err.message);
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <>
      <h1>Search people on GitHub</h1>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        <input
          className="input-name"
          type="text"
          placeholder="Enter username..."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <button
          className="search-btn"
          onClick={getAllData}
        
        >
          Search
        </button>
      </div>

      {loading && <p>Loading...</p>}

      {error && <p className="error-handle">{error}</p>}

      {userData && (
        <div className="profile">
          <h3>Profile</h3>
          <img src={userData.avatar_url} alt={userData.login} />
          <div>
            <h3>{userData.name || userData.login}</h3>
            <p>{userData.bio || "No bio available."}</p>
            <p>Followers: {userData.followers}</p>
            <a href={userData.html_url} target="_blank">
              View Profile
            </a>
          </div>
        </div>
      )}

      {repos.length > 0 && (
        <div>
          <h2>All Repositories</h2>
          <ul style={{ listStyle: "none" }}>
            {repos.map((repo) => (
              <li
                key={repo.id}
                style={{ border: "1px solid black", margin: "10px" }}
              >
                <a href={repo.html_url} target="_blank">
                  {repo.name}
                </a>
                <p className="starsForks">
                  Stars: {repo.stargazers_count} | Forks:
                  {repo.forks_count}
                </p>
                {repo.language && <span> - {repo.language}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};

export default GitHubProfileFinder;
