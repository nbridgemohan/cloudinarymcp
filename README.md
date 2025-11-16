# Cloudinary MCP Server

A Model Context Protocol (MCP) server that provides tools for interacting with the Cloudinary API. This server allows you to upload images, manage resources, search, and perform various Cloudinary operations.

## Features

The server provides the following tools:

- **upload_image**: Upload images from local file paths or URLs
- **list_resources**: List uploaded resources (images/videos) with optional filtering
- **get_resource_details**: Get detailed information about specific resources
- **delete_resource**: Delete resources from Cloudinary
- **search_resources**: Search for resources using Cloudinary Search API
- **generate_url**: Generate Cloudinary URLs with transformations
- **get_usage**: Get account usage statistics
- **add_tag**: Add tags to existing resources
- **create_folder**: Create new folders
- **list_folders**: List all folders

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Update the `.env` file with your Cloudinary credentials:

```env
CLOUDINARY_CLOUD_NAME="your_cloud_name_here"
CLOUDINARY_KEY="your_api_key"
CLOUDINARY_SECRET="your_api_secret"
```

You can find these credentials in your [Cloudinary Console](https://console.cloudinary.com/).

### 3. Run the Server

```bash
npm start
```

The server runs on stdio and is designed to be used with MCP clients.

## Using with Claude Desktop

To use this server with Claude Desktop, add the following to your Claude Desktop configuration file:

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "cloudinary": {
      "command": "node",
      "args": ["c:\\apps\\cloudinarymcp\\index.js"]
    }
  }
}
```

After adding this configuration, restart Claude Desktop.

## Available Tools

### upload_image
Upload an image to Cloudinary from a local file path or URL.

**Parameters:**
- `file` (required): Local file path or URL
- `public_id` (optional): Custom public ID
- `folder` (optional): Folder path in Cloudinary
- `tags` (optional): Array of tags

### list_resources
List uploaded resources from Cloudinary.

**Parameters:**
- `resource_type` (optional): "image", "video", or "raw" (default: "image")
- `max_results` (optional): Maximum results to return (default: 10)
- `prefix` (optional): Filter by folder/path prefix

### get_resource_details
Get detailed information about a specific resource.

**Parameters:**
- `public_id` (required): Public ID of the resource
- `resource_type` (optional): "image", "video", or "raw" (default: "image")

### delete_resource
Delete a resource from Cloudinary.

**Parameters:**
- `public_id` (required): Public ID to delete
- `resource_type` (optional): "image", "video", or "raw" (default: "image")

### search_resources
Search for resources using Cloudinary Search API.

**Parameters:**
- `expression` (required): Search expression (e.g., "cat AND tags:animal")
- `max_results` (optional): Maximum results (default: 10)
- `sort_by` (optional): Field to sort by (e.g., "created_at")

### generate_url
Generate a Cloudinary URL with transformations.

**Parameters:**
- `public_id` (required): Public ID of the resource
- `transformation` (optional): Object with transformation options (width, height, crop, format, quality, etc.)
- `resource_type` (optional): "image", "video", or "raw" (default: "image")

**Example transformation:**
```json
{
  "width": 300,
  "height": 300,
  "crop": "fill",
  "quality": "auto",
  "format": "webp"
}
```

### get_usage
Get current account usage statistics. No parameters required.

### add_tag
Add tags to existing resources.

**Parameters:**
- `public_ids` (required): Array of public IDs to tag
- `tag` (required): Tag to add
- `resource_type` (optional): "image", "video", or "raw" (default: "image")

### create_folder
Create a new folder in Cloudinary.

**Parameters:**
- `path` (required): Folder path to create

### list_folders
List all folders in Cloudinary.

**Parameters:**
- `max_results` (optional): Maximum results (default: 10)

## Example Usage

Once connected to Claude Desktop, you can ask Claude to:

- "Upload this image to Cloudinary: /path/to/image.jpg"
- "List all images in my Cloudinary account"
- "Get details about the image with public_id 'sample'"
- "Search for all images tagged with 'landscape'"
- "Generate a thumbnail URL for image 'sample' with 300x300 dimensions"
- "Show me my Cloudinary usage statistics"
- "Create a folder called 'products'"

## Development

The server is built using:
- [@modelcontextprotocol/sdk](https://github.com/modelcontextprotocol/sdk) - MCP SDK
- [cloudinary](https://cloudinary.com/documentation/node_integration) - Cloudinary Node.js SDK
- [dotenv](https://github.com/motdotla/dotenv) - Environment variable management

## License

MIT
