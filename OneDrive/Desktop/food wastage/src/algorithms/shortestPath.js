/**
 * Graph and Shortest Path Algorithms
 * Implements Dijkstra's algorithm for optimal routing
 */

const { calculateDistance, calculateTotalRouteTime } = require('./distance');

/**
 * Graph representation of locations
 */
class Graph {
  constructor() {
    this.vertices = new Map();
    this.edges = new Map();
  }

  /**
   * Add a vertex (location) to the graph
   * @param {string} id - Unique identifier
   * @param {Object} location - Location details {coordinates, type, name}
   */
  addVertex(id, location) {
    this.vertices.set(id, location);
    this.edges.set(id, new Map());
  }

  /**
   * Add a weighted edge between two vertices (distance between locations)
   * @param {string} from - Source vertex ID
   * @param {string} to - Destination vertex ID
   * @param {number} weight - Distance in kilometers
   */
  addEdge(from, to, weight) {
    if (!this.edges.has(from)) {
      this.edges.set(from, new Map());
    }
    if (!this.edges.has(to)) {
      this.edges.set(to, new Map());
    }

    this.edges.get(from).set(to, weight);
    this.edges.get(to).set(from, weight); // Bidirectional
  }

  /**
   * Get weight/distance between two vertices
   * @param {string} from - Source vertex ID
   * @param {string} to - Destination vertex ID
   * @returns {number} Distance or Infinity if no edge
   */
  getWeight(from, to) {
    if (!this.edges.has(from)) return Infinity;
    return this.edges.get(from).get(to) || Infinity;
  }

  /**
   * Get all neighbors of a vertex
   * @param {string} vertexId - Vertex ID
   * @returns {Array} Array of neighbor vertex IDs
   */
  getNeighbors(vertexId) {
    if (!this.edges.has(vertexId)) return [];
    return Array.from(this.edges.get(vertexId).keys());
  }
}

/**
 * Dijkstra's Algorithm - Find shortest path between two points
 * @param {Graph} graph - Graph object with vertices and edges
 * @param {string} start - Starting vertex ID
 * @param {string} end - Ending vertex ID
 * @returns {Object} {path: Array of vertex IDs, distance: total distance}
 */
const dijkstraShortestPath = (graph, start, end) => {
  const distances = new Map();
  const previous = new Map();
  const unvisited = new Set();

  // Initialize distances
  for (const [vertexId] of graph.vertices) {
    distances.set(vertexId, vertexId === start ? 0 : Infinity);
    previous.set(vertexId, null);
    unvisited.add(vertexId);
  }

  while (unvisited.size > 0) {
    // Find unvisited vertex with minimum distance
    let current = null;
    let minDistance = Infinity;

    for (const vertexId of unvisited) {
      const distance = distances.get(vertexId);
      if (distance < minDistance) {
        minDistance = distance;
        current = vertexId;
      }
    }

    if (current === null || current === end) {
      break;
    }

    unvisited.delete(current);

    // Check neighbors
    for (const neighbor of graph.getNeighbors(current)) {
      if (!unvisited.has(neighbor)) continue;

      const weight = graph.getWeight(current, neighbor);
      const newDistance = distances.get(current) + weight;

      if (newDistance < distances.get(neighbor)) {
        distances.set(neighbor, newDistance);
        previous.set(neighbor, current);
      }
    }
  }

  // Reconstruct path
  const path = [];
  let current = end;

  while (current !== null) {
    path.unshift(current);
    current = previous.get(current);
  }

  return {
    path: path[0] === start ? path : [],
    distance: distances.get(end)
  };
};

/**
 * Traveling Salesman Problem (TSP) using nearest neighbor heuristic
 * Fast approximation for route optimization
 * @param {Graph} graph - Graph object
 * @param {string} start - Starting vertex ID
 * @param {Array} required - Array of required vertex IDs to visit
 * @returns {Object} {path: Array of vertex IDs, totalDistance: number}
 */
const nearestNeighborTSP = (graph, start, required = []) => {
  const path = [start];
  let current = start;
  const visited = new Set([start]);
  const toVisit = new Set(required.filter((v) => v !== start));

  while (toVisit.size > 0) {
    let nearest = null;
    let minDistance = Infinity;

    // Find nearest unvisited vertex
    for (const vertex of toVisit) {
      const distance = graph.getWeight(current, vertex);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = vertex;
      }
    }

    if (nearest === null) break;

    path.push(nearest);
    visited.add(nearest);
    toVisit.delete(nearest);
    current = nearest;
  }

  // Calculate total distance
  let totalDistance = 0;
  for (let i = 0; i < path.length - 1; i++) {
    totalDistance += graph.getWeight(path[i], path[i + 1]);
  }

  return {
    path,
    totalDistance
  };
};

/**
 * Build graph from donations and locations
 * @param {Array} donations - Array of donation objects with restaurant and ngo info
 * @returns {Graph} Constructed graph object
 */
const buildDeliveryGraph = (donations) => {
  const graph = new Graph();
  const addedLocations = new Set();

  for (const donation of donations) {
    const restaurantId = donation.restaurantId._id.toString();
    const ngoId = donation.ngoId._id.toString();

    // Add restaurant vertex
    if (!addedLocations.has(restaurantId)) {
      graph.addVertex(restaurantId, {
        coordinates: donation.restaurantId.location.coordinates,
        type: 'restaurant',
        name: donation.restaurantId.name
      });
      addedLocations.add(restaurantId);
    }

    // Add NGO vertex
    if (!addedLocations.has(ngoId)) {
      graph.addVertex(ngoId, {
        coordinates: donation.ngoId.location.coordinates,
        type: 'ngo',
        name: donation.ngoId.name
      });
      addedLocations.add(ngoId);
    }

    // Add edge (calculate distance)
    const distance = calculateDistance(
      donation.restaurantId.location.coordinates,
      donation.ngoId.location.coordinates
    );
    graph.addEdge(restaurantId, ngoId, distance);
  }

  return graph;
};

module.exports = {
  Graph,
  dijkstraShortestPath,
  nearestNeighborTSP,
  buildDeliveryGraph
};
