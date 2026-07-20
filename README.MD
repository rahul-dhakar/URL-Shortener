# URL Shortener

A full-stack URL Shortener application built with FastAPI, React, and SQLite that converts long URLs into short, shareable links. The application generates unique short URLs, stores URL mappings in a database, and efficiently redirects users to their original destinations.

## Overview

The URL Shortener is designed to simplify the sharing and management of web links by creating compact, easy-to-use URLs. Using a React frontend, FastAPI backend, and SQLite database, the application provides a seamless experience for generating and accessing shortened links.

This project demonstrates modern full-stack development practices, including API development, database integration, frontend-backend communication, URL routing, and persistent data storage.

## Features

- Shorten long URLs instantly
- Unique short code generation
- Automatic redirection to original URLs
- Persistent storage with SQLite
- RESTful API built with FastAPI
- Responsive user interface built with React
- Fast and efficient URL lookup

## Tech Stack

### Frontend

- React.js
- JavaScript
- HTML5
- CSS3

### Backend

- Python
- FastAPI

### Database

- SQLite

## How It Works

1. Users submit a long URL through the React interface.
2. The FastAPI backend generates a unique short code.
3. The original URL and short code are stored in the SQLite database.
4. A shortened URL is returned to the user.
5. When the short URL is accessed, the application retrieves the original URL from the database and redirects the user to the destination website.

## Learning Outcomes

This project demonstrates:

- Full-stack application development
- Building REST APIs with FastAPI
- Database operations using SQLite
- Frontend development with React
- URL routing and redirection
- Client-server communication

## Future Enhancements

- Custom short URLs
- QR code generation
- Click analytics and tracking
- User authentication
- URL expiration support
- Admin dashboard

## License

This project is licensed under the MIT License.
