 
<template>
  <div class="app">
    <!-- 左侧区域 -->
    <div class="left-panel">
      <div style="display: flex;justify-content: space-between;">
        <el-upload class="upload-demo" action="#" :on-change="handleFileChange" :show-file-list="false"
          :auto-upload="false">
          <el-button type="primary">上传文件</el-button>
        </el-upload>
        <el-button type="success" @click="downloadJson">下载数据</el-button>
      </div>

      <div class="controls">
        <div class="control" draggable="true" @dragstart="dragStart">文本框</div>
        <div class="control" draggable="true" @dragstart="dragStart">图片框</div>
      </div>
      <!-- 新增下载按钮 -->


    </div>

    <!-- 中间区域 -->
    <div class="center-panel">
      <div class="page-controls">
        <div class="page-info">
          {{ currentPage + 1 }}/{{ pages.length }}
        </div>
        <div class="zoom-controls">
          <el-button @click="zoomOut">缩小</el-button>
          <el-button @click="zoomIn">放大</el-button>
        </div>
        <div class="image-size-info">
          尺寸: {{ currentImageWidth }} × {{ currentImageHeight }} px
        </div>
      </div>
      <div class="page-list" @scroll="handleScroll" :style="{ zoom: zoomLevel }">
        <div v-for="(page, index) in pages" :key="index" class="page"
          :style="{ width: pageWidth + 'px', height: pageHeight + 'px', marginBottom: '20px' }">
          <img id="drag-element" @drop="(event) => drop(event, index)" @dragover.prevent :src="page" alt="Page" class="page-image" />
          <div v-for="(item, i) in items[index]" :key="i">
            <!-- 文本框 -->
            <div v-if="item.type == 'text'" class="item" :class="{ selected: item.selected, }" :style="item.style"
              @mousedown="startDrag(item, $event, index)" @click="mouseclick(item)" @mouseover="mouseover(item)"@mouseout="mouseout(item)" >
              <input v-model="item.content" style="width:100%;height:100%;flex: 1; " />
              <!-- <el-input v-model="item.content" style="width:100%;height:100%;flex: 1;" /> -->
              <div class="item-name">{{ item.name }}</div>
              <div class="item-coords-x">x {{ parseInt(item.style.left, 10) }}</div>
              <div class="item-coords-y">y {{ parseInt(item.style.top, 10) }}</div>

              <div class="item-delete" v-if="item.delete" @click="todelete(item)">
                <Delete style="width: 15px;height: 15px;" />
              </div>

              <div class="resize-handle left" @mousedown="startResize(item, 'left', $event, index)"></div>
              <div class="resize-handle right" @mousedown="startResize(item, 'right', $event, index)"></div>

            </div>
            <div v-if="item.type == 'image'" class="item" :class="{ selected: item.selected, }" :style="item.style"
              @mousedown="startDrag(item, $event, index)" @click="mouseclick(item)" @mouseover="mouseover(item)"@mouseout="mouseout(item)">
              <div class="item-name">{{ item.name }}</div>
              <div class="item-coords-x">x {{ Math.round(parseInt(item.style.left, 10) + parseInt(item.style.width, 10) / 2) }}</div>
              <div class="item-coords-y">y {{ Math.round(parseInt(item.style.top, 10) + parseInt(item.style.height, 10) / 2) }}</div>
              <div class="item-delete" v-if="item.delete" @click="todelete(item)">
                <Delete style="width: 15px;height: 15px;" />
              </div>
              <div class="resize-handle top-left" @mousedown="startResize(item, 'top-left', $event, index)"></div>
              <div class="resize-handle top-right" @mousedown="startResize(item, 'top-right', $event, index)"></div>
              <div class="resize-handle bottom-left" @mousedown="startResize(item, 'bottom-left', $event, index)"></div>
              <div class="resize-handle bottom-right" @mousedown="startResize(item, 'bottom-right', $event, index)">
              </div>

              <div class="resize-handle left" @mousedown="startResize(item, 'left', $event, index)"></div>
              <div class="resize-handle right" @mousedown="startResize(item, 'right', $event, index)"></div>
              <div class="resize-handle bottom" @mousedown="startResize(item, 'bottom', $event, index)"></div>
              <div class="resize-handle top" @mousedown="startResize(item, 'top', $event, index)"></div>
            </div>
            <!-- <div class="item-name">{{ item.name }}</div>
            <div class="item-coords">{{ item.style.left }}, {{ item.style.top }}</div> -->

            <!-- <div class="resize-handle top-left" @mousedown="startResize(item, 'top-left', $event, index)"></div>
            <div class="resize-handle top-right" @mousedown="startResize(item, 'top-right', $event, index)"></div>
            <div class="resize-handle bottom-left" @mousedown="startResize(item, 'bottom-left', $event, index)"></div>
            <div class="resize-handle bottom-right" @mousedown="startResize(item, 'bottom-right', $event, index)"></div>

            <div class="resize-handle left" @mousedown="startResize(item, 'left', $event, index)"></div>
            <div class="resize-handle right" @mousedown="startResize(item, 'right', $event, index)"></div>
            <div class="resize-handle bottom" @mousedown="startResize(item, 'bottom', $event, index)"></div>
            <div class="resize-handle top" @mousedown="startResize(item, 'top', $event, index)"></div> -->
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧区域 -->
    <div class="right-panel">
            <!-- 大小 -->
            <div v-for="item, index in tableData" style="margin-top: 20px;">
        <div v-if="item.selected" style="display: flex;">
          <div> 长：</div>
          <el-input  type="number" @change="changeTable(index, item.page)" v-model="item.width" style="width: 240px"
            placeholder="Please input" />
          <div style="margin-left: 5px;"> 宽：</div>
          <el-input type="number" @change="changeTable(index, item.page)" :disabled="item.type === 'text'" v-model="item.height"
            style="width: 240px" placeholder="Please input" />

        </div>

      </div>

      <el-table :data="tableData" style="width: 100%">
        <el-table-column prop="name" label="名称" width="100" />
        <el-table-column prop="page" label="页面"  />
        <el-table-column prop="x" label="X坐标" />
        <el-table-column prop="y" label="Y坐标" />
      </el-table>



    </div>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, type CSSProperties } from 'vue';
import { ElMessage } from 'element-plus';
import {Delete } from '@element-plus/icons-vue'
import * as pdfjsLib from 'pdfjs-dist';
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.10.377/pdf.worker.min.js';

// 定义类型
interface Item {
  type: 'text' | 'image';
  page: number;
  content: string
  style: CSSProperties & { left: string; top: string; width: string; height: string };
  name?: string;
  delete: boolean;
  selected?: boolean; // 新增选中状态

}


interface TableDataItem {
  type: string;
  name: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  selected?: boolean; // 新增选中状态

}

// 定义响应式变量
const scrollTop = ref(0);
const pages = ref<string[]>([]);

const items = ref<Item[][]>([]);
const draggingItem = ref<Item | null>(null);
const resizingItem = ref<Item | null>(null);
const resizeDirection = ref<string | null>(null);
const pageWidth = ref<number>(595); // 图片固定宽度为595px
const pageHeight = ref<number>(842); // 图片固定高度为842px
const currentPage = ref<number>(0);
const zoomLevel = ref<number>(1);
const dragOffset = ref<{ x: number; y: number }>({ x: 0, y: 0 });
const currentPageIndex = ref<number>(0); // 当前页面的索引
const currentImageWidth = ref<number>(0); // 当前图片宽度
const currentImageHeight = ref<number>(0); // 当前图片高度

const handleFileChange = (file: { raw: File }) => {
  if (file.raw.type === 'application/pdf') {
    // 处理 PDF 文件
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const arrayBuffer = e.target?.result as ArrayBuffer;
      pdfjsLib.getDocument({ data: arrayBuffer }).promise.then((pdfDoc: any) => {
        const numPages = pdfDoc.numPages;
        const loadPage = (pageNum: number) => {
          return pdfDoc.getPage(pageNum).then((page: any) => {
            const viewport = page.getViewport({ scale: 2 }); // 调整渲染比例为2
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext('2d');

            const renderContext = {
              canvasContext: ctx,
              viewport: viewport,
            };

            return page.render(renderContext).promise.then(() => {
              return canvas.toDataURL();
            });
          });
        };

        const loadPages = (pageNum: number) => {
          if (pageNum > numPages) {
            return Promise.resolve();
          }
          return loadPage(pageNum).then((dataUrl: any) => {
            pages.value.push(dataUrl);
            items.value.push([]);
            return loadPages(pageNum + 1);
          });
        };

        loadPages(1).then(() => {
          // 更新当前图片尺寸
          updateCurrentImageSize();
        });
        console.log(pages.value);
      });
    };
    reader.readAsArrayBuffer(file.raw);
  } else {
    ElMessage({
      message: '只允许上传PDF文件',
      type: 'error',
      plain: true,
    })
  }
};

const dragStart = (event: DragEvent) => {
  event.dataTransfer?.setData('text/plain', (event.target as HTMLElement).innerText);
};
const element = document.getElementById('drag-element');
if (element) {
  element.addEventListener('dragover', (event) => {
    event.preventDefault();
    // 实时跟踪鼠标位置
    const mouseX = event.clientX;
    const mouseY = event.clientY;
    console.log(`Mouse Position: (${mouseX}, ${mouseY})`);
  });
}


// const mousover = (item:any) => {
//       // 取消所有选中状态
//     //   alert("ee ")
//     //   items.value.forEach(pageItems => {
//     //   pageItems.forEach(item => item.selected = false);
//     // });

//     // 设置当前选中状态
//     item.selected = true;
// }
// const mouseout = (item:any) => {
//       // 取消所有选中状态
//     //   alert("ee ")
//     //   items.value.forEach(pageItems => {
//     //   pageItems.forEach(item => item.selected = false);
//     // });
//     item.selected = false;

// }
const mouseclick = (item: any) => {
  // 取消所有选中状态

  items.value.forEach(pageItems => {
    pageItems.forEach(item => item.selected = false);
  });
  item.selected = true;
  // 设置当前选中状态
  updateTableData();


}
let timeoutId:any
const mouseover = (item: any) => {

  clearTimeout(timeoutId);
  items.value.forEach(pageItems => {
    pageItems.forEach(item => item.delete = false);
  });
  item.delete = true;

}
const mouseout = (item: any) => {
  timeoutId = setTimeout(() => {
  item.delete = false;
}, 100);
}
const todelete = (_item: any) => {
  items.value.forEach((pageItems, _pageIndex) => {
        const selectedIndex = pageItems.findIndex(item => item.delete);
        if (selectedIndex !== -1) {
          pageItems.splice(selectedIndex, 1);
          updateTableData();
        }
  });
}

// const cancleSelected = ()=>{
//     items.value.forEach(pageItems => {
//       pageItems.forEach(item => item.selected = false);
//     });

// }

const drop = (event: DragEvent, index: number) => {
  const type = event.dataTransfer?.getData('text/plain') as '文本框' | '图片框';
  const width = type === '文本框'?220:120;
  const height = type === '文本框'?30:120;
  
  // 根据类型计算定位坐标
  let left, top;
  if (type === '图片框') {
    // 图片框以中心点坐标定位
    left = Math.max(0, (event.offsetX ?? 0) / zoomLevel.value - width / 2);
    top = Math.max(0, (event.offsetY ?? 0) / zoomLevel.value - height / 2);
  } else {
    // 文本框以左上角坐标定位
    left = Math.max(0, (event.offsetX ?? 0) / zoomLevel.value - 50);
    top = Math.max(0, (event.offsetY ?? 0) / zoomLevel.value - 12.5);
  }
  
  const newItem: Item = {
    type: type === '文本框' ? 'text' : 'image',
    page: index,
    content: '',
    delete: false,
    style: {
      position: 'absolute',
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
    },
  };

  items.value[index].push(newItem);
  updateTableData();
};

// 拖拽移动

const startDrag = (item: Item, event: MouseEvent, pageIndex: number) => {
  if ((event.target as HTMLElement).classList.contains('item')) {


    draggingItem.value = item;
    currentPageIndex.value = pageIndex;
    dragOffset.value = {
      x: event.clientX - parseInt(item.style.left),
      y: event.clientY - parseInt(item.style.top),
    };
    event.preventDefault();
  }
};
const moveItem = (event: MouseEvent) => {
  if (draggingItem.value) {
    const left = Math.max(0, event.clientX - dragOffset.value.x);
    const top = Math.max(0, event.clientY - dragOffset.value.y);

    // 确保拖动不超出当前页面的范围
    const maxLeft = pageWidth.value - parseInt(draggingItem.value.style.width);
    const maxTop = pageHeight.value - parseInt(draggingItem.value.style.height);

    draggingItem.value.style.left = `${Math.min(left, maxLeft)}px`;
    draggingItem.value.style.top = `${Math.min(top, maxTop)}px`;
    updateTableData();
  }
};

// 拖拽调整大小
const startResize = (item: Item, direction: string, event: MouseEvent, pageIndex: number) => {
  resizingItem.value = item;
  resizeDirection.value = direction;
  currentPageIndex.value = pageIndex;
  event.preventDefault();
};

const resizeItem = (event: MouseEvent) => {
  if (resizingItem.value) {
    const left = parseInt(resizingItem.value.style.left);
    const top = parseInt(resizingItem.value.style.top);

    const width = parseInt(resizingItem.value.style.width);
    const height = parseInt(resizingItem.value.style.height);

    switch (resizeDirection.value) {
      case 'top-left':
        if (left == 0 && event.movementX < 0) return
        if (left > 585 && event.movementX > 0) return
        if (width == 10 && event.movementX > 0) return

        if (top == 0 && event.movementY < 0) return
        if (height == 10 && event.movementY > 0) return

        console.log("ee ", event.movementY)
        resizingItem.value.style.top = `${Math.max(0, top + event.movementY)}px`;
        resizingItem.value.style.left = `${Math.max(0, left + event.movementX)}px`;

        resizingItem.value.style.height = `${Math.max(10, height - event.movementY)}px`;
        resizingItem.value.style.width = `${Math.max(10, width - event.movementX)}px`;
        break;
      case 'top-right':

        resizingItem.value.style.top = `${Math.max(0, top + event.movementY)}px`;
        resizingItem.value.style.width = `${Math.max(10, width + event.movementX)}px`;
        resizingItem.value.style.height = `${Math.max(10, height - event.movementY)}px`;
        break;
      case 'bottom-left':
        if (left == 0 && event.movementX < 0) return
        if (left + event.movementX > 585) return

        if (width == 10 && event.movementX > 0) return

        if (left == 0 && event.movementX < 0) return
        if (width == 10 && event.movementX > 0) return
        resizingItem.value.style.left = `${Math.max(0, left + event.movementX)}px`;
        resizingItem.value.style.height = `${Math.max(10, height + event.movementY)}px`;
        resizingItem.value.style.width = `${Math.max(10, width - event.movementX)}px`;
        break;
      case 'bottom-right':
        resizingItem.value.style.height = `${Math.max(10, height + event.movementY)}px`;
        resizingItem.value.style.width = `${Math.max(10, width + event.movementX)}px`;
        break;
      case 'bottom':
        resizingItem.value.style.height = `${Math.max(10, height + event.movementY)}px`;
        break;
      case 'top':
        if (left == 0 && event.movementX < 0) return
        if (left > 585 && event.movementX > 0) return
        if (width == 10 && event.movementX > 0) return

        if (top == 0 && event.movementY < 0) return
        if (height == 10 && event.movementY > 0) return
        resizingItem.value.style.top = `${Math.max(0, top + event.movementY)}px`;
        resizingItem.value.style.height = `${Math.max(10, height - event.movementY)}px`;
        break;
      case 'right':
        resizingItem.value.style.width = `${Math.max(10, width + event.movementX)}px`;
        break;
      case 'left':
        if (left == 0 && event.movementX < 0) return
        if (left == 585 && event.movementX > 0) return

        if ((left + event.movementX) > 585) return
        if ((left + event.movementX) < 0) {
          event.movementX == left - 10
        }
        if (width == 10 && event.movementX > 0) return
        console.log("ee ", event.movementX)
        resizingItem.value.style.left = `${Math.max(0, left + event.movementX)}px`;
        resizingItem.value.style.width = `${Math.max(10, width - event.movementX)}px`;
        break;
    }

    // 确保调整大小不超出当前页面的范围
    const maxWidth = pageWidth.value - left;
    const maxHeight = pageHeight.value - top;

    resizingItem.value.style.width = `${Math.min(parseInt(resizingItem.value.style.width), maxWidth)}px`;
    resizingItem.value.style.height = `${Math.min(parseInt(resizingItem.value.style.height), maxHeight)}px`;

    updateTableData();
  }
};
document.addEventListener('mousemove', moveItem);
document.addEventListener('mouseup', () => {
  draggingItem.value = null;
  dragOffset.value = { x: 0, y: 0 };
});

document.addEventListener('mousemove', resizeItem);
document.addEventListener('mouseup', () => {
  resizingItem.value = null;
  resizeDirection.value = null;
});

const tableData = ref<TableDataItem[]>([]);

const updateTableData = () => {
  tableData.value = [];

  items.value.forEach((pageItems, pageIndex) => {
    pageItems.forEach((item, index) => {
      const name = item.type === 'text' ? `文本框${index + 1}` : `图片框${index + 1}`;
      item.name = name;
      
      // 根据类型计算坐标
      let x, y;
      if (item.type === 'image') {
        // 图片框显示中心点坐标
        x = Math.round(parseInt(item.style.left, 10) + parseInt(item.style.width, 10) / 2);
        y = Math.round(parseInt(item.style.top, 10) + parseInt(item.style.height, 10) / 2);
      } else {
        // 文本框显示左上角坐标
        x = parseInt(item.style.left, 10);
        y = parseInt(item.style.top, 10);
      }
      
      tableData.value.push({
        type: item.type,
        name: name,
        page: pageIndex + 1,
        x: x,
        y: y,
        // position: `${item.style.left}, ${item.style.top}`,
        // size: `${item.style.width}, ${item.style.height}`,
        width: parseInt(item.style.width, 10),
        height: parseInt(item.style.height, 10),
        selected: item.selected,

      });
    });
  });
};
const changeTable = (index: number, page: number) => {
  console.log(items.value, page)
  if(tableData.value[index].width>595-parseInt(items.value[page - 1][index].style.left,10)){
    ElMessage({
      message: '超出范围',
      type: 'error',
      plain: true,
    })
    return
  }
  if(tableData.value[index].height>842-parseInt(items.value[page - 1][index].style.top,10)){
    ElMessage({
      message: '超出范围',
      type: 'error',
      plain: true,
    })
    return
  }
  if(tableData.value[index].width<0){
    ElMessage({
      message: '长度不能为负',
      type: 'error',
      plain: true,
    })
    return
  }
  if(tableData.value[index].height<0){
    ElMessage({
      message: '宽度不能为负',
      type: 'error',
      plain: true,
    })
    return
  }
  items.value[page - 1][index].style.width = tableData.value[index].width + 'px';
  items.value[page - 1][index].style.height = tableData.value[index].height + 'px';
}

// 更新当前图片尺寸
const updateCurrentImageSize = () => {
  if (pages.value.length > 0) {
    currentImageWidth.value = Math.round(pageWidth.value * zoomLevel.value);
    currentImageHeight.value = Math.round(pageHeight.value * zoomLevel.value);
  }
};

const zoomIn = () => {
  if (zoomLevel.value > 2) return;
  zoomLevel.value += 0.1;
  updateCurrentImageSize();
  console.log(zoomLevel.value);
};

const zoomOut = () => {
  if (zoomLevel.value < 0.6) return;
  if (zoomLevel.value > 0.2) {
    zoomLevel.value -= 0.1;
    updateCurrentImageSize();
    console.log(zoomLevel.value);
  }
};

const handleScroll = (event: Event) => {
  scrollTop.value = (event.target as HTMLElement).scrollTop;
  const pageIndex = Math.floor(scrollTop.value / (pageHeight.value + 20));
  currentPage.value = pageIndex;
};

onMounted(() => {
  const scrollbar = document.querySelector('.page-list') as HTMLElement;
  if (scrollbar) {
    scrollbar.addEventListener('scroll', handleScroll);
  }
  // 监听 Delete 键
  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Delete') {
      items.value.forEach((pageItems, _pageIndex) => {
        const selectedIndex = pageItems.findIndex(item => item.selected);
        if (selectedIndex !== -1) {
          pageItems.splice(selectedIndex, 1);
          updateTableData();
        }
      });
    }
  });
});

// 新增下载JSON函数
const downloadJson = () => {
  const timestamp = new Date().getTime();
  const fileName = `${timestamp}.json`;
  const jsonContent = JSON.stringify(items.value, null, 2);
  const blob = new Blob([jsonContent], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
</script>
<style>
/* 设置滚动条的整体样式 */
::-webkit-scrollbar {
  width: 8px;
  /* 滚动条宽度 */
  height: 8px;
  /* 垂直滚动条高度 */
}

/* 滚动条轨道 */
::-webkit-scrollbar-track {
  background-color: #f1f1f1;
  /* 轨道背景色 */
}

/* 滚动条滑块 */
::-webkit-scrollbar-thumb {
  background-color: #c0bfbf;
  /* 滑块颜色 */
  border-radius: 4px;
  /* 滑块圆角 */
}

/* 鼠标悬停在滑块上时的样式 */
::-webkit-scrollbar-thumb:hover {
  background-color: #858383;
  /* 悬停时滑块颜色 */
}

.app {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

body {
  margin: 0;
}

.left-panel {
  width: 200px;
  padding: 20px;
  border-right: 1px solid #ccc;
}

.center-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
  /* padding: 20px; */
  background-color: #f9f9f9;
}

.right-panel {
  width: 300px;
  padding: 10px;
  border-left: 1px solid #ccc;
  overflow-y: auto;
}

.controls {
  margin-top: 20px;
}

.control {
  padding: 10px;
  margin-bottom: 10px;
  border-radius: 15px;
  text-align: center;
  border: 1px solid #ccc;
  cursor: grab;
}

input {
  border: none;
  background-color: rgba(255, 255, 255, 0.8);
  outline: rgb(48, 123, 246);
}



/* 改变 input 元素的选中框样式 */

.page-list {
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow-x: hidden;
  width: 100%;
  height: 100%;
  overflow: auto;
  background-color: #F7F8FA;
}

.page {
  width: 100%;
  position: relative;
  margin-top: 30px;
  transform-origin: top left;
}

.page-image {
  width: 100%;
  height: 100%;
  user-select: none;
  -webkit-user-drag: none; /* 禁止拖动 */
  /* 防止图片被选中 */
}

.item {
  position: absolute;
  border: 1px solid #000;
  background-color: rgba(255, 255, 255, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  cursor: grab;
  box-sizing: border-box;
  padding: 5px;
}

.item-delete {
  position: absolute;
  top: 50%;
  right: -21px;
  width: 20px;
  padding: 2px;
  box-sizing: border-box;
  text-align: center;
  height: 20px;
  color: rgba(19, 24, 32, 0.4);
  /* background-color: rgba(19, 24, 32, 0.4); */
  cursor: pointer;
  transform: translateY(-50%);
  opacity: 1; /* 初始不透明度 */
  transition: opacity 0.5s ease-in-out; /* 添加过渡效果 */
}

.item-delete.fade-out {
  opacity: 0; /* 最终不透明度 */
}
.item-name {
  position: absolute;
  top: -15px;
  height: 15px;
  padding: 2px;
  left: -1px;
  font-size: 8px;
  box-sizing: border-box;
  color: #ffffff;
  background-color: rgb(48, 123, 246)
}

.item-coords-x {
  position: absolute;
  padding: 2px;
  top: -31px;
  right: -1px;
  box-sizing: border-box;
  width: 33px;
  height: 15px;
  font-size: 10px;
  color: #ffffff;
  background-color: rgba(19, 24, 32, 0.4)
}

.item-coords-y {
  position: absolute;
  padding: 2px;
  top: -16px;
  width: 33px;
  box-sizing: border-box;
  height: 15px;
  right: -1px;
  font-size: 10px;
  color: #ffffff;
  background-color: rgba(19, 24, 32, 0.4)
}

.resize-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background-color: #00000000;
  /* background-color: #802ec4; */
}

.resize-handle.top-left {
  top: -5px;
  left: -5px;

  cursor: nwse-resize;
}


.resize-handle.top-right {
  top: -5px;
  right: -5px;
  cursor: nesw-resize;
}

.resize-handle.bottom-left {
  bottom: -5px;
  left: -5px;
  cursor: nesw-resize;
}

.resize-handle.bottom-right {
  bottom: -5px;
  right: -5px;
  cursor: nwse-resize;
}

.resize-handle.left {
  height: calc(100% - 10px);
  width: 4px;
  left: -2px;
  cursor: ew-resize;
}

.resize-handle.right {
  height: calc(100% - 10px);
  width: 4px;
  right: -2px;
  cursor: ew-resize;
}

.resize-handle.bottom {
  bottom: -2px;
  width: calc(100% - 10px);
  height: 4px;
  cursor: ns-resize;
}

.resize-handle.top {
  top: -2px;
  width: calc(100% - 10px);
  height: 4px;
  cursor: ns-resize;
}

.item.selected {
  border: 1px solid rgb(48, 123, 246);
}

.page-controls {
  width: 100%;
  order: -1;
  background-color: rgb(255, 255, 255);
  display: flex;
  justify-content: center;
  align-items: center;
  height: 50px;
  border-bottom: 1px solid #ccc;

}

.page-info {
  background-color: #F7F8FA;
  padding: 5px;
  font-size: 16px;
  margin: 0 10px;
}

.zoom-controls {
  display: flex;
  gap: 0px;
  margin-left: 5px
}

.image-size-info {
  background-color: #F7F8FA;
  padding: 5px 10px;
  font-size: 14px;
  margin-left: 20px;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
  color: #666;
  font-weight: 500;
}
</style>