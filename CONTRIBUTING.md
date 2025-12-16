# Contributing to BWMS

We love your input! We want to make contributing to this project as easy and transparent as possible, whether it's:

- Reporting a bug
- Discussing the current state of the code
- Submitting a fix
- Proposing new features
- Becoming a maintainer

## We Develop with GitHub

We use GitHub to host code, to track issues and feature requests, as well as accept pull requests.

## Development Setup

To get started with development, you'll need to set up the development environment.

1.  **Prerequisites:**
    *   Docker and Docker Compose
    *   Node.js and npm
    *   Go

2.  **Fork and Clone:**
    *   Fork the repository on GitHub.
    *   Clone your fork locally: `git clone https://github.com/your-username/bwms.git`

3.  **Install Dependencies:**
    *   `npm install`

4.  **Run the Application:**
    *   The easiest way to run the application is to use the `start.ps1` (for Windows) or `start.sh` (for Mac/Linux) script. This will start the entire stack, including the Hyperledger Fabric network and the backend service.

5.  **Run the Tests:**
    *   To run the API tests: `npm run test -- erp-prototype/tests/api.test.js`
    *   To run the Fabric integration tests: `npm run test -- erp-prototype/tests/fabric.test.js`
    *   To run the chaincode unit tests: `cd erp-prototype/chaincode && go test`

## Pull Request Process

Pull requests are the best way to propose changes to the codebase. We actively welcome your pull requests:

1.  Fork the repo and create your branch from `main`.
2.  Make your changes and ensure that the code lints.
3.  Add tests for your changes. We have three types of tests:
    *   API tests (`erp-prototype/tests/api.test.js`)
    *   Fabric integration tests (`erp-prototype/tests/fabric.test.js`)
    *   Chaincode unit tests (`erp-prototype/chaincode/contract_test.go`)
4.  Ensure that all tests pass by running `npm test`.
5.  If you've changed APIs, update the `API.md` file.
6.  Issue that pull request!

## Any contributions you make will be under the MIT Software License

In short, when you submit code changes, your submissions are understood to be under the same [MIT License](http://choosealicense.com/licenses/mit/) that covers the project. Feel free to contact the maintainers if that's a concern.

## Report bugs using GitHub's [issues](https://github.com/username/bwms/issues)

We use GitHub issues to track public bugs. Report a bug by [opening a new issue](https://github.com/username/bwms/issues/new); it's that easy!

## Write bug reports with detail, background, and sample code

**Great Bug Reports** tend to have:

- A quick summary and/or background
- Steps to reproduce
  - Be specific!
  - Give sample code if you can
- What you expected would happen
- What actually happens
- Notes (possibly including why you think this might be happening, or stuff you tried that didn't work)

## Use a Consistent Coding Style

* Use consistent indentation (2 spaces for indentation)
* Use descriptive variable and function names
* Add comments for complex or non-obvious code sections
* Follow existing code patterns in the repository

## License

By contributing, you agree that your contributions will be licensed under its MIT License.

## References

This document was adapted from the open-source contribution guidelines for [Facebook's Draft](https://github.com/facebook/draft-js/blob/a9316a723f9e918afde44dea68b5f9f39b7d9b00/CONTRIBUTING.md)