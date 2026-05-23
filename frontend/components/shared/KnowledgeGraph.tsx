/**
 * Author: Kinjal Chowdhury
 * Date: 26-June-2024
 */
/**
 * Represents a knowledge graph component.
 * @component
 */
"use client";
import React, { useRef, useEffect, useState } from "react";
import { fetchGraphData } from "../../lib/neo4j";
import { Network } from "vis-network";
import { LoadingSpinner } from "./LoadingSpiner";
// import { color } from 'framer-motion';

const KnowledgeGraph = ({ windowId }: { windowId: string }) => {
  const containerRef = useRef(null);
  const [tooltipContent, setTooltipContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [noNode, setNoNode] = useState(false);
  const nodeTypeColors = {
    SuperParent: "#000000",
    Parent: "#B63323",
    Chunk: "#15B1F0",
  };
  useEffect(() => {
    const getColorByNodeType = (type) => {
      return nodeTypeColors[type] || "#000000"; // Default color if type is not found
    };
    const loadGraph = async () => {
      setLoading(true);
      const { nodes, edges } = await fetchGraphData(windowId);
      nodes.length === 0 ? setNoNode(true) : setNoNode(false);
      nodes.forEach((node) => {
        node.color = getColorByNodeType(node.type);
      });

      const data = { nodes, edges };
      console.log(data);
      const options = {
        nodes: {
          shape: "dot",
          size: 16,
          font: {
            size: 16,
            color: "#000000", // Node text color
          },
          color: "#00ccff",
          borderWidth: 2,
        },
        edges: {
          width: 2,
          color: "#808080",
        },
        interaction: {
          hover: true,
        },
      };
      setLoading(false);
      if (containerRef && containerRef.current) {
        const network = new Network(containerRef.current, data, options);

        network.on("click", function (params) {
          if (params.nodes.length > 0) {
            const nodeId = params.nodes[0];
            const node = nodes.find((node) => node.id === nodeId);
          }
        });

        network.on("hoverNode", function (params) {
          const nodeId = params.node;
          const nodes = data.nodes.find((n) => n.id === nodeId);
          nodes.text
            ? setTooltipContent(nodes.text)
            : setTooltipContent("central node");
        });
      }
    };
    windowId ? loadGraph() : setNoNode(true);
  }, [windowId]);

  return loading ? (
    <div className="flex justify-center">
      <LoadingSpinner />
    </div>
  ) : noNode ? (
    <div className="flex justify-center">No data present</div>
  ) : (
    <div className="flex flex-wrap p-4 bg-gray-100 rounded-lg shadow-md h-[70vh]">
  <div ref={containerRef} className="w-full sm:w-3/4 p-4 bg-white rounded-lg shadow-inner h-[67vh]">
  </div>
  <div className="w-full sm:w-1/4 p-4 mt-4 sm:mt-0 bg-blue-100 rounded-lg overflow-auto h-[67vh] break-words content-center">
  {tooltipContent||"hover on the nodes to get more informations"}
  </div>
</div>
  );
};

export default KnowledgeGraph;