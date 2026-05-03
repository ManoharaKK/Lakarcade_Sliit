// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract NftMarket is ERC721URIStorage, Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;

    // ─────────────────────────────────────────────
    //  Core structs
    // ─────────────────────────────────────────────

    struct NftItem {
        uint tokenId;
        uint price;
        address creator;        // original artisan (Owner 1) — excluded from POR
        bool isListed;
        uint royaltyRate;       // basis points, e.g. 500 = 5 %
        uint porRate;           // basis points, e.g. 200 = 2 %
    }

    // ─────────────────────────────────────────────
    //  State
    // ─────────────────────────────────────────────

    uint public listingPrice = 0.025 ether;

    Counters.Counter private _listedItems;
    Counters.Counter private _tokenIds;

    mapping(string  => bool)     private _usedTokenURIs;
    mapping(uint    => NftItem)  private _idToNftItem;

    mapping(address => mapping(uint => uint)) private _ownedTokens;
    mapping(uint    => uint)                  private _idToOwnIndex;
    uint256[]                                 private _allNfts;
    mapping(uint    => uint)                  private _idToNfIndex;

    // POR: chronological ownership history per token (index 0 = artisan)
    mapping(uint => address[]) private _ownershipHistory;
    // Deduplication guard
    mapping(uint => mapping(address => bool)) private _hasBeenOwner;

    // ─────────────────────────────────────────────
    //  Events
    // ─────────────────────────────────────────────

    event NftItemCreated(
        uint    indexed tokenId,
        uint    price,
        address indexed creator,
        bool    isListed,
        uint    royaltyRate,
        uint    porRate
    );

    event NftSold(
        uint    indexed tokenId,
        address indexed from,
        address indexed to,
        uint    salePrice,
        uint    royaltyPaid,
        uint    porPoolPaid,
        uint    sellerReceived
    );

    event PorSharePaid(
        uint    indexed tokenId,
        address indexed recipient,
        uint    amount
    );

    // ─────────────────────────────────────────────
    //  Constructor
    // ─────────────────────────────────────────────

    constructor() ERC721("Creatures NFT", "CNFT") {}

    // ─────────────────────────────────────────────
    //  Admin
    // ─────────────────────────────────────────────

    function setListingPrice(uint newPrice) external onlyOwner {
        require(newPrice > 0, "Price must be greater than 0");
        listingPrice = newPrice;
    }

    // ─────────────────────────────────────────────
    //  View helpers
    // ─────────────────────────────────────────────

    function getNftItem(uint tokenId) public view returns (NftItem memory) {
        return _idToNftItem[tokenId];
    }

    function listedItemsCount() public view returns (uint) {
        return _listedItems.current();
    }

    function tokenURIExists(string memory tokenURI) public view returns (bool) {
        return _usedTokenURIs[tokenURI];
    }

    function totalSupply() public view returns (uint) {
        return _allNfts.length;
    }

    function tokenByIndex(uint index) public view returns (uint) {
        require(index < totalSupply(), "Index out of bounds");
        return _allNfts[index];
    }

    function tokenOfOwnerByIndex(address owner, uint index) public view returns (uint) {
        require(index < ERC721.balanceOf(owner), "Index out of bounds");
        return _ownedTokens[owner][index];
    }

    /// @notice Full chronological ownership history (index 0 = artisan)
    function getOwnershipHistory(uint tokenId) public view returns (address[] memory) {
        return _ownershipHistory[tokenId];
    }

    /// @notice Number of POR-eligible owners (history length minus artisan)
    function porEligibleCount(uint tokenId) public view returns (uint) {
        uint histLen = _ownershipHistory[tokenId].length;
        return histLen > 1 ? histLen - 1 : 0;
    }

    function getAllNftsOnSale() public view returns (NftItem[] memory) {
        uint allItemCount = totalSupply();
        uint currentIndex = 0;
        NftItem[] memory items = new NftItem[](_listedItems.current());

        for (uint i = 0; i < allItemCount; i++) {
            uint tokenId = tokenByIndex(i);
            NftItem storage item = _idToNftItem[tokenId];
            if (item.isListed) {
                items[currentIndex] = item;
                currentIndex += 1;
            }
        }
        return items;
    }

    function getOwnedNfts() public view returns (NftItem[] memory) {
        uint ownedItemsCount = ERC721.balanceOf(msg.sender);
        NftItem[] memory items = new NftItem[](ownedItemsCount);

        for (uint i = 0; i < ownedItemsCount; i++) {
            uint tokenId = tokenOfOwnerByIndex(msg.sender, i);
            items[i] = _idToNftItem[tokenId];
        }
        return items;
    }

    // ─────────────────────────────────────────────
    //  Minting
    // ─────────────────────────────────────────────

    /**
     * @param tokenURI   Metadata URI (must be unique)
     * @param price      Initial listing price in wei
     * @param royaltyBps Royalty rate in basis points (e.g. 500 = 5%)
     * @param porBps     POR rate in basis points    (e.g. 200 = 2%)
     *
     * royaltyBps + porBps must be < 10000
     */
    function mintToken(
        string memory tokenURI,
        uint price,
        uint royaltyBps,
        uint porBps
    ) public payable returns (uint) {
        require(!tokenURIExists(tokenURI),      "Token URI already exists");
        require(msg.value == listingPrice,       "Incorrect listing fee");
        require(royaltyBps + porBps < 10000,     "Rates exceed 100%");
        require(price > 0,                       "Price must be > 0");

        _tokenIds.increment();
        _listedItems.increment();

        uint newTokenId = _tokenIds.current();

        _safeMint(msg.sender, newTokenId);
        _setTokenURI(newTokenId, tokenURI);
        _usedTokenURIs[tokenURI] = true;

        // Artisan recorded at index 0 — permanently excluded from POR
        _ownershipHistory[newTokenId].push(msg.sender);
        _hasBeenOwner[newTokenId][msg.sender] = true;

        _idToNftItem[newTokenId] = NftItem(
            newTokenId,
            price,
            msg.sender,
            true,
            royaltyBps,
            porBps
        );

        emit NftItemCreated(newTokenId, price, msg.sender, true, royaltyBps, porBps);
        return newTokenId;
    }

    // ─────────────────────────────────────────────
    //  Buy  (royalty + POR engine)
    // ─────────────────────────────────────────────

    /**
     * Payment distribution on every resale:
     *
     *   royaltyAmount  = price × royaltyBps / 10000  → artisan
     *   porPool        = price × porBps     / 10000  → split equally among
     *                                                   all previous owners
     *                                                   EXCEPT the artisan
     *   sellerReceives = price − royaltyAmount − porPool
     *
     * If no POR-eligible owners exist yet, porPool rolls into sellerAmount.
     */
    function buyNft(uint tokenId) public payable nonReentrant {
        NftItem storage item = _idToNftItem[tokenId];
        uint price     = item.price;
        address seller = ERC721.ownerOf(tokenId);

        require(msg.sender != seller,  "You already own this NFT");
        require(msg.value  == price,   "Please submit the asking price");
        require(item.isListed,         "NFT is not listed for sale");

        // 1. Calculate amounts
        uint royaltyAmount = (price * item.royaltyRate) / 10000;
        uint porPool       = (price * item.porRate)     / 10000;
        uint sellerAmount  = price - royaltyAmount - porPool;

        // 2. Pay artisan royalty
        if (royaltyAmount > 0) {
            payable(item.creator).transfer(royaltyAmount);
        }

        // 3. Distribute POR pool
        //    Eligible = history[1..n] excluding the current seller
        address[] storage history = _ownershipHistory[tokenId];
        uint histLen = history.length;

        address[] memory eligible = new address[](histLen);
        uint eligibleCount = 0;

        for (uint i = 1; i < histLen; i++) {       // skip index 0 (artisan)
            address candidate = history[i];
            if (candidate != seller) {
                bool alreadyAdded = false;
                for (uint j = 0; j < eligibleCount; j++) {
                    if (eligible[j] == candidate) { alreadyAdded = true; break; }
                }
                if (!alreadyAdded) {
                    eligible[eligibleCount] = candidate;
                    eligibleCount++;
                }
            }
        }

        uint porDistributed = 0;
        if (eligibleCount > 0 && porPool > 0) {
            uint share = porPool / eligibleCount;
            for (uint i = 0; i < eligibleCount; i++) {
                if (share > 0) {
                    payable(eligible[i]).transfer(share);
                    emit PorSharePaid(tokenId, eligible[i], share);
                    porDistributed += share;
                }
            }
            // Integer-division dust goes to seller — no trapped wei
            uint dust = porPool - porDistributed;
            if (dust > 0) sellerAmount += dust;
        } else {
            // No eligible POR owners — pool goes to seller
            sellerAmount += porPool;
        }

        // 4. Pay seller
        payable(seller).transfer(sellerAmount);

        // 5. Update state
        item.isListed = false;
        _listedItems.decrement();

        // Record buyer in ownership history (deduplicated)
        if (!_hasBeenOwner[tokenId][msg.sender]) {
            _ownershipHistory[tokenId].push(msg.sender);
            _hasBeenOwner[tokenId][msg.sender] = true;
        }

        // 6. Transfer token
        _transfer(seller, msg.sender, tokenId);

        emit NftSold(tokenId, seller, msg.sender, price,
                     royaltyAmount, porPool, sellerAmount);
    }

    // ─────────────────────────────────────────────
    //  List / Re-list / Update price
    // ─────────────────────────────────────────────

    function placeNftOnSale(uint tokenId, uint newPrice) public payable {
        require(ERC721.ownerOf(tokenId) == msg.sender, "Not the owner");
        require(!_idToNftItem[tokenId].isListed,        "Already on sale");
        require(msg.value == listingPrice,              "Incorrect listing fee");
        require(newPrice > 0,                           "Price must be > 0");

        _idToNftItem[tokenId].isListed = true;
        _idToNftItem[tokenId].price    = newPrice;
        _listedItems.increment();
    }

    function updateNftPrice(uint tokenId, uint newPrice) public {
        require(ERC721.ownerOf(tokenId) == msg.sender, "Not the owner");
        require(_idToNftItem[tokenId].isListed,         "NFT is not listed");
        require(newPrice > 0,                           "Price must be > 0");

        _idToNftItem[tokenId].price = newPrice;
    }

    // ─────────────────────────────────────────────
    //  ERC-721 enumeration hooks
    // ─────────────────────────────────────────────

    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 firstTokenId,
        uint256 batchSize
    ) internal virtual override {
        super._beforeTokenTransfer(from, to, firstTokenId, batchSize);

        if (from == address(0)) {
            _addTokenToAllTokensEnumeration(firstTokenId);
        } else if (from != to) {
            _removeTokenFromOwnerEnumeration(from, firstTokenId);
        }

        if (to == address(0)) {
            _removeTokenFromAllTokensEnumeration(firstTokenId);
        } else if (to != from) {
            _addTokenToOwnerEnumeration(to, firstTokenId);
        }
    }

    function _addTokenToAllTokensEnumeration(uint tokenId) private {
        _idToNfIndex[tokenId] = _allNfts.length;
        _allNfts.push(tokenId);
    }

    function _addTokenToOwnerEnumeration(address to, uint tokenId) private {
        uint length = ERC721.balanceOf(to);
        _ownedTokens[to][length] = tokenId;
        _idToOwnIndex[tokenId]   = length;
    }

    function _removeTokenFromOwnerEnumeration(address from, uint tokenId) private {
        uint lastTokenIndex = ERC721.balanceOf(from) - 1;
        uint tokenIndex     = _idToOwnIndex[tokenId];

        if (tokenIndex != lastTokenIndex) {
            uint lastTokenId = _ownedTokens[from][lastTokenIndex];
            _ownedTokens[from][tokenIndex] = lastTokenId;
            _idToOwnIndex[lastTokenId]     = tokenIndex;
        }

        delete _idToOwnIndex[tokenId];
        delete _ownedTokens[from][lastTokenIndex];
    }

    function _removeTokenFromAllTokensEnumeration(uint tokenId) private {
        uint lastTokenIndex = _allNfts.length - 1;
        uint tokenIndex     = _idToNfIndex[tokenId];
        uint lastTokenId    = _allNfts[lastTokenIndex];

        _allNfts[tokenIndex]      = lastTokenId;
        _idToNfIndex[lastTokenId] = tokenIndex;

        delete _idToNfIndex[tokenId];
        _allNfts.pop();
    }
}