/**
 * Author: Kinjal Chowdhury
 * Date: 25-June-2024
 */
/**
 * Fetches graph data from Neo4j database.
 * @returns {Promise<{ nodes: any[], edges: any[] }>} The graph data containing nodes and edges.
 */
"use server";
import neo4j from "neo4j-driver";


export const fetchGraphData = async (windowId: string) => {
  const url = process.env.NEO4J_URL;
  const password = process.env.NEO4J_PASSWORD
  const user = process.env.NEO4J_USERNAME;

  const driver = neo4j.driver(url, neo4j.auth.basic(user, password));
  const session = driver.session();

  try {
    const query = `MATCH (n {chat_window_id: "${windowId}"})-[r]->(m)-[r2]->(c) RETURN n, m, r, r2, c`;
    const result = await session.run(query);

    const nodes = [];
    const edges = [];

    result.records.forEach((record) => {
      const window_node = record.get("n");
      const url_node = record.get("m");
      const chunk_node = record.get("c");
      const windowToUrlEdge = record.get("r");
      const urlToChunkEdge = record.get("r2");

      const windowNodeId = window_node.identity.toInt();
      const urlNodeId = url_node.identity.toInt();
      const chunkNodeId = chunk_node.identity.toInt();
      const windowNodeToUrlNodeEdgeId = windowToUrlEdge.identity.toInt();
      const urlNodeToChunkNodeEdgeId = urlToChunkEdge.identity.toInt();

      const existingEdge = edges.find(
        (windowToUrlEdge) =>
          windowToUrlEdge.source === windowNodeToUrlNodeEdgeId &&
          windowToUrlEdge.target === windowNodeToUrlNodeEdgeId
      );

      nodes.push({
        id: windowNodeId,
        node: window_node.properties.source,
        source: window_node.properties.source,
        text: window_node.properties.content,
        type: window_node.labels[0],
      });
      nodes.push({
        id: urlNodeId,
        node: url_node.properties.source,
        source: url_node.properties.source,
        text: url_node.properties.name?.replaceAll("_"," "),
        type: url_node.labels[0],
      });

      nodes.push({
        id: chunkNodeId,
        node: chunk_node.properties.source,
        source: chunk_node.properties.source,
        text: chunk_node.properties.content,
        type: chunk_node.labels[0],
      });
      if (!existingEdge) {
        edges.push({
          from: windowNodeId,
          to: urlNodeId,
          source: windowNodeToUrlNodeEdgeId,
          target: windowNodeToUrlNodeEdgeId,
        });
      }
      edges.push({
        from: chunkNodeId,
        to: urlNodeId,
        source: urlNodeToChunkNodeEdgeId,
        target: urlNodeToChunkNodeEdgeId,
      });
    });

    return {
      nodes: [...new Map(nodes.map((node) => [node.id, node])).values()],
      edges,
    };
  } finally {
    await session.close();
  }
};