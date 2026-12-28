function getUser(id) {
  return {
    id: id,
    name: "QA Test User",
    status: "active"
  };
}

module.exports = { getUser };
