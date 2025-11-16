#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_SECRET,
});

// Create server instance
const server = new Server(
  {
    name: 'cloudinary-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'upload_image',
        description: 'Upload an image to Cloudinary from a local file path or URL',
        inputSchema: {
          type: 'object',
          properties: {
            file: {
              type: 'string',
              description: 'Local file path or URL of the image to upload',
            },
            public_id: {
              type: 'string',
              description: 'Optional public ID for the uploaded image',
            },
            folder: {
              type: 'string',
              description: 'Optional folder path in Cloudinary',
            },
            tags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Optional tags for the image',
            },
          },
          required: ['file'],
        },
      },
      {
        name: 'list_resources',
        description: 'List uploaded resources (images/videos) from Cloudinary',
        inputSchema: {
          type: 'object',
          properties: {
            resource_type: {
              type: 'string',
              enum: ['image', 'video', 'raw'],
              description: 'Type of resources to list',
              default: 'image',
            },
            max_results: {
              type: 'number',
              description: 'Maximum number of results to return (default: 10)',
              default: 10,
            },
            prefix: {
              type: 'string',
              description: 'Optional prefix to filter resources by folder/path',
            },
          },
        },
      },
      {
        name: 'get_resource_details',
        description: 'Get detailed information about a specific resource',
        inputSchema: {
          type: 'object',
          properties: {
            public_id: {
              type: 'string',
              description: 'Public ID of the resource',
            },
            resource_type: {
              type: 'string',
              enum: ['image', 'video', 'raw'],
              description: 'Type of resource',
              default: 'image',
            },
          },
          required: ['public_id'],
        },
      },
      {
        name: 'delete_resource',
        description: 'Delete a resource from Cloudinary',
        inputSchema: {
          type: 'object',
          properties: {
            public_id: {
              type: 'string',
              description: 'Public ID of the resource to delete',
            },
            resource_type: {
              type: 'string',
              enum: ['image', 'video', 'raw'],
              description: 'Type of resource',
              default: 'image',
            },
          },
          required: ['public_id'],
        },
      },
      {
        name: 'search_resources',
        description: 'Search for resources using Cloudinary Search API',
        inputSchema: {
          type: 'object',
          properties: {
            expression: {
              type: 'string',
              description: 'Search expression (e.g., "cat AND tags:animal")',
            },
            max_results: {
              type: 'number',
              description: 'Maximum number of results (default: 10)',
              default: 10,
            },
            sort_by: {
              type: 'string',
              description: 'Field to sort by (e.g., "created_at", "uploaded_at")',
            },
          },
          required: ['expression'],
        },
      },
      {
        name: 'generate_url',
        description: 'Generate a Cloudinary URL with transformations',
        inputSchema: {
          type: 'object',
          properties: {
            public_id: {
              type: 'string',
              description: 'Public ID of the resource',
            },
            transformation: {
              type: 'object',
              description: 'Transformation options (width, height, crop, format, quality, etc.)',
            },
            resource_type: {
              type: 'string',
              enum: ['image', 'video', 'raw'],
              description: 'Type of resource',
              default: 'image',
            },
          },
          required: ['public_id'],
        },
      },
      {
        name: 'get_usage',
        description: 'Get current Cloudinary account usage statistics',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
      {
        name: 'add_tag',
        description: 'Add tags to existing resources',
        inputSchema: {
          type: 'object',
          properties: {
            public_ids: {
              type: 'array',
              items: { type: 'string' },
              description: 'Array of public IDs to tag',
            },
            tag: {
              type: 'string',
              description: 'Tag to add',
            },
            resource_type: {
              type: 'string',
              enum: ['image', 'video', 'raw'],
              description: 'Type of resource',
              default: 'image',
            },
          },
          required: ['public_ids', 'tag'],
        },
      },
      {
        name: 'create_folder',
        description: 'Create a new folder in Cloudinary',
        inputSchema: {
          type: 'object',
          properties: {
            path: {
              type: 'string',
              description: 'Folder path to create',
            },
          },
          required: ['path'],
        },
      },
      {
        name: 'list_folders',
        description: 'List all folders in Cloudinary',
        inputSchema: {
          type: 'object',
          properties: {
            max_results: {
              type: 'number',
              description: 'Maximum number of results (default: 10)',
              default: 10,
            },
          },
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'upload_image': {
        const uploadOptions = {
          public_id: args.public_id,
          folder: args.folder,
          tags: args.tags,
        };

        const result = await cloudinary.uploader.upload(args.file, uploadOptions);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'list_resources': {
        const result = await cloudinary.api.resources({
          type: 'upload',
          resource_type: args.resource_type || 'image',
          max_results: args.max_results || 10,
          prefix: args.prefix,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'get_resource_details': {
        const result = await cloudinary.api.resource(args.public_id, {
          resource_type: args.resource_type || 'image',
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'delete_resource': {
        const result = await cloudinary.uploader.destroy(args.public_id, {
          resource_type: args.resource_type || 'image',
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'search_resources': {
        let searchQuery = cloudinary.search
          .expression(args.expression)
          .max_results(args.max_results || 10);

        if (args.sort_by) {
          searchQuery = searchQuery.sort_by(args.sort_by, 'desc');
        }

        const result = await searchQuery.execute();

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'generate_url': {
        const url = cloudinary.url(args.public_id, {
          resource_type: args.resource_type || 'image',
          ...args.transformation,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ url }, null, 2),
            },
          ],
        };
      }

      case 'get_usage': {
        const result = await cloudinary.api.usage();

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'add_tag': {
        const result = await cloudinary.uploader.add_tag(
          args.tag,
          args.public_ids,
          {
            resource_type: args.resource_type || 'image',
          }
        );

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'create_folder': {
        const result = await cloudinary.api.create_folder(args.path);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      case 'list_folders': {
        const result = await cloudinary.api.root_folders({
          max_results: args.max_results || 10,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Cloudinary MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
